#ifndef SAFEHALO_NETWORK_MANAGER_H
#define SAFEHALO_NETWORK_MANAGER_H

#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include "Config.h"
#include "Secrets.h"
#include "EventLog.h"

class NetworkManager {
public:
  NetworkManager() : server_(SAFEHALO_HTTP_PORT) {}

  bool begin(EventLog& events) {
    WiFi.persistent(false);
    staConfigured_ = (SAFEHALO_STA_SSID[0] != '\0');

    WiFi.mode(staConfigured_ ? WIFI_AP_STA : WIFI_AP);
    apStarted_ = WiFi.softAP(SAFEHALO_AP_SSID, SAFEHALO_AP_PASSWORD,
                             SAFEHALO_AP_CHANNEL, false, SAFEHALO_AP_MAX_CONN);

    if (!apStarted_) {
      Serial.println(F("[WARN] Wi-Fi AP failed to start; local sensing and SOS remain active"));
      events.add(millis(), "device_issue", "wifi_ap_failed", "Wi-Fi access point failed to start");
    } else {
      apIp_ = WiFi.softAPIP();
      lastStationCount_ = WiFi.softAPgetStationNum();
      Serial.print(F("[OK] Wi-Fi AP active: SSID="));
      Serial.print(SAFEHALO_AP_SSID);
      Serial.print(F(" | URL=http://"));
      Serial.println(apIp_);
      server_.begin();
    }

    if (staConfigured_) {
      WiFi.begin(SAFEHALO_STA_SSID, SAFEHALO_STA_PASSWORD);
      Serial.print(F("[INFO] Connecting Wi-Fi STA to: "));
      Serial.println(SAFEHALO_STA_SSID);
    } else {
      Serial.println(F("[INFO] Wi-Fi STA disabled (SAFEHALO_STA_SSID empty in Secrets.h); running AP-only"));
    }

    return apStarted_;
  }

  void update(EventLog& events) {
    if (apStarted_) {
      server_.handleClient();

      uint8_t stations = WiFi.softAPgetStationNum();
      if (stations != lastStationCount_) {
        if (stations > lastStationCount_) {
          events.add(millis(), "info", "phone_connected", "Supervisor device joined SafeHalo AP");
        } else if (stations == 0) {
          events.add(millis(), "info", "phone_disconnected", "All supervisor devices disconnected from AP");
        }
        lastStationCount_ = stations;
      }
    }

    if (staConfigured_) {
      bool staNow = (WiFi.status() == WL_CONNECTED);
      if (staNow != lastStaConnected_) {
        lastStaConnected_ = staNow;
        if (staNow) {
          Serial.print(F("[OK] Wi-Fi STA connected, IP="));
          Serial.println(WiFi.localIP());
          events.add(millis(), "info", "sta_connected", "Router Wi-Fi connected");
        } else {
          Serial.println(F("[WARN] Wi-Fi STA disconnected (local AP & alarms remain active)"));
          events.add(millis(), "info", "sta_disconnected", "Router Wi-Fi disconnected");
        }
      }
    }
  }

  ESP8266WebServer& server() { return server_; }
  bool isApActive() const { return apStarted_; }
  bool isStaConfigured() const { return staConfigured_; }
  bool isStaConnected() const { return staConfigured_ && (WiFi.status() == WL_CONNECTED); }
  uint8_t connectedStations() const { return apStarted_ ? WiFi.softAPgetStationNum() : 0; }
  bool isPhoneConnected() const { return connectedStations() > 0; }
  IPAddress apIp() const { return apIp_; }
  IPAddress staIp() const { return WiFi.localIP(); }

private:
  ESP8266WebServer server_;
  bool apStarted_ = false;
  bool staConfigured_ = false;
  bool lastStaConnected_ = false;
  uint8_t lastStationCount_ = 0;
  IPAddress apIp_;
};

#endif // SAFEHALO_NETWORK_MANAGER_H
