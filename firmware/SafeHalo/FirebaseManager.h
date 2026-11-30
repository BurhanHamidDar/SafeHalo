#ifndef SAFEHALO_FIREBASE_MANAGER_H
#define SAFEHALO_FIREBASE_MANAGER_H

#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecureBearSSL.h>
#include <math.h>
#include "Config.h"
#include "Secrets.h"
#include "EventLog.h"

class FirebaseManager {
public:
  void begin() {
    enabled_ = (SAFEHALO_STA_SSID[0] != '\0') && (SAFEHALO_FIREBASE_URL[0] != '\0');
    if (!enabled_) {
      Serial.println(F("[INFO] Firebase RTDB sync disabled (set STA + FIREBASE_URL in Secrets.h)"));
      return;
    }

    tlsClient_.setBufferSizes(1024, 1024);
    tlsClient_.setSession(&tlsSession_);
    tlsClient_.setInsecure();

    http_.setReuse(true);
    http_.setTimeout(FIREBASE_HTTP_TIMEOUT_MS);

    Serial.print(F("[OK] Firebase RTDB sync enabled -> "));
    Serial.print(SAFEHALO_FIREBASE_URL);
    Serial.println(SAFEHALO_FIREBASE_PATH);
  }

  bool isEnabled() const { return enabled_; }
  bool isConnected() const { return enabled_ && connected_; }
  int lastHttpCode() const { return lastHttpCode_; }
  unsigned long lastSyncMs() const { return lastSyncMs_; }
  void markEventsDirty() { eventsDirty_ = true; }
  void setSyncedCautionTemp(float tempC) { lastRemoteTempC_ = tempC; }

  // Pushes live status every FIREBASE_SYNC_INTERVAL_MS (or immediately on alert change)
  template <typename StatusFn, typename EventsFn, typename AckFn, typename TempFn>
  void update(unsigned long nowMs,
              bool staConnected,
              bool emergencyActive,
              float currentCautionTempC,
              StatusFn buildStatus,
              EventsFn buildEvents,
              AckFn onRemoteAck,
              TempFn onRemoteTempC) {
    if (!enabled_ || !staConnected) {
      connected_ = false;
      return;
    }

    bool emergencyChanged = (emergencyActive != lastEmergencySynced_);
    if (!emergencyChanged && (nowMs - lastAttemptMs_ < FIREBASE_SYNC_INTERVAL_MS)) {
      return;
    }
    lastAttemptMs_ = nowMs;

    // Initialize /commands.json once on initial connection with current threshold
    if (!commandsInitialized_) {
      char initBuf[80];
      snprintf(initBuf, sizeof(initBuf),
               "{\"sos_ack\":false,\"caution_temp_c\":%.1f}", currentCautionTempC);
      int initCode = sendJson(F("PUT"), F("/commands.json"), String(initBuf), true);
      recordHttpResult("PUT /commands.json", initCode);
      if (initCode >= 200 && initCode < 300) {
        commandsInitialized_ = true;
        lastRemoteTempC_ = currentCautionTempC;
        lastSyncMs_ = nowMs;
      }
      return;
    }

    // 1. Always push latest sensor & alert status promptly
    {
      String payload;
      buildStatus(payload);
      int code = sendJson(F("PUT"), F("/status.json"), payload, true);
      recordHttpResult("PUT /status.json", code);
      if (code >= 200 && code < 300) {
        lastSyncMs_ = nowMs;
        lastEmergencySynced_ = emergencyActive;
      }
    }

    // 2. Push events only when a new event was logged
    if (eventsDirty_) {
      String payload;
      buildEvents(payload);
      int code = sendJson(F("PUT"), F("/events.json"), payload, true);
      recordHttpResult("PUT /events.json", code);
      if (code >= 200 && code < 300) {
        eventsDirty_ = false;
        lastSyncMs_ = nowMs;
      }
      return;
    }

    // 3. Poll /commands.json every N cycles (or immediately when emergency is active)
    cmdPollCounter_++;
    if (emergencyActive || cmdPollCounter_ >= FIREBASE_CMD_POLL_CYCLES) {
      cmdPollCounter_ = 0;
      String body;
      int code = getJson(F("/commands.json"), body);
      recordHttpResult("GET /commands.json", code);
      if (code >= 200 && code < 300) {
        if (emergencyActive && body.indexOf(F("\"sos_ack\":true")) >= 0) {
          onRemoteAck();
          sendJson(F("PUT"), F("/commands/sos_ack.json"), F("false"), true);
        }

        int idx = body.indexOf(F("\"caution_temp_c\":"));
        if (idx >= 0) {
          float val = body.substring(idx + 17).toFloat();
          if (val >= DEMO_CAUTION_TEMP_MIN_C && val <= DEMO_CAUTION_TEMP_MAX_C &&
              fabsf(val - lastRemoteTempC_) >= 0.1f) {
            lastRemoteTempC_ = val;
            onRemoteTempC(val);
          }
        }
        lastSyncMs_ = nowMs;
      }
    }
  }

private:
  BearSSL::WiFiClientSecure tlsClient_;
  BearSSL::Session tlsSession_;
  HTTPClient http_;

  bool enabled_ = false;
  bool connected_ = false;
  bool commandsInitialized_ = false;
  bool eventsDirty_ = true;
  bool lastEmergencySynced_ = false;
  float lastRemoteTempC_ = DEMO_CAUTION_TEMP_C;
  uint8_t cmdPollCounter_ = 0;
  int lastHttpCode_ = 0;
  int lastLoggedErrorCode_ = 0;
  unsigned long lastAttemptMs_ = 0;
  unsigned long lastSyncMs_ = 0;

  void recordHttpResult(const char* op, int code) {
    lastHttpCode_ = code;
    bool ok = (code >= 200 && code < 300);
    if (ok) {
      if (!connected_) {
        Serial.print(F("[OK] Firebase RTDB connected (HTTP "));
        Serial.print(code);
        Serial.println(')');
      }
      connected_ = true;
      lastLoggedErrorCode_ = 0;
    } else {
      connected_ = false;
      if (code != lastLoggedErrorCode_) {
        lastLoggedErrorCode_ = code;
        Serial.print(F("[WARN] Firebase "));
        Serial.print(op);
        Serial.print(F(" failed: HTTP "));
        Serial.println(code);
      }
    }
  }

  String buildEndpoint(const __FlashStringHelper* suffix, bool silentWrite) const {
    String url;
    url.reserve(180);
    url += SAFEHALO_FIREBASE_URL;
    url += SAFEHALO_FIREBASE_PATH;
    url += suffix;
    bool hasQuery = false;
    if (SAFEHALO_FIREBASE_AUTH[0] != '\0') {
      url += F("?auth=");
      url += SAFEHALO_FIREBASE_AUTH;
      hasQuery = true;
    }
    if (silentWrite) {
      url += hasQuery ? F("&print=silent") : F("?print=silent");
    }
    return url;
  }

  int sendJson(const __FlashStringHelper* method,
               const __FlashStringHelper* suffix,
               const String& body,
               bool silentWrite) {
    String url = buildEndpoint(suffix, silentWrite);
    if (!http_.begin(tlsClient_, url)) {
      return -1;
    }
    http_.addHeader(F("Content-Type"), F("application/json"));
    int code = http_.sendRequest(String(method).c_str(), body);
    http_.end();
    return code;
  }

  int getJson(const __FlashStringHelper* suffix, String& outBody) {
    String url = buildEndpoint(suffix, false);
    if (!http_.begin(tlsClient_, url)) {
      return -1;
    }
    int code = http_.GET();
    if (code >= 200 && code < 300) {
      outBody = http_.getString();
    }
    http_.end();
    return code;
  }
};

#endif // SAFEHALO_FIREBASE_MANAGER_H
