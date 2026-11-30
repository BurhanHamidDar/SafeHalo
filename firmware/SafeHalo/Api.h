#ifndef SAFEHALO_API_H
#define SAFEHALO_API_H

#include <Arduino.h>
#include <ESP8266WebServer.h>
#include "Config.h"
#include "Secrets.h"
#include "DashboardAssets.h"
#include "SensorManager.h"
#include "SOSManager.h"
#include "AlertManager.h"
#include "ActuatorManager.h"
#include "NetworkManager.h"
#include "FirebaseManager.h"
#include "EventLog.h"

namespace SafeHaloApi {

inline void appendJsonFloatOrNull(String& out, float val, uint8_t decimals, bool valid) {
  if (!valid || !isfinite(val)) {
    out += F("null");
    return;
  }
  out += String(val, (unsigned int)decimals);
}

inline void appendJsonEscaped(String& out, const char* text) {
  out += '"';
  if (text) {
    for (const char* p = text; *p; ++p) {
      if (*p == '"' || *p == '\\') {
        out += '\\';
      }
      if (*p == '\n' || *p == '\r') {
        out += ' ';
      } else {
        out += *p;
      }
    }
  }
  out += '"';
}

inline void buildStatusJson(String& out,
                            unsigned long nowMs,
                            const SensorManager& sensors,
                            const AlertManager& alerts,
                            const SOSManager& sos,
                            const ActuatorManager& actuators,
                            const NetworkManager& network,
                            const FirebaseManager& firebase) {
  const BME280Data& b = sensors.bme();
  const MPU6050Data& m = sensors.mpu();
  const MAX30102Data& p = sensors.max30102();

  out = "";
  out.reserve(1024);

  out += F("{\"device\":{\"name\":\"");
  out += SAFEHALO_DEVICE_NAME;
  out += F("\",\"firmware_version\":\"");
  out += SAFEHALO_FIRMWARE_VERSION;
  out += F("\",\"uptime_seconds\":");
  out += String(nowMs / 1000UL);
  out += F(",\"wifi_mode\":\"");
  out += network.isStaConfigured() ? F("ap_sta") : F("access_point");
  out += F("\",\"ap_ssid\":\"");
  out += SAFEHALO_AP_SSID;
  out += F("\",\"ap_ip\":\"");
  out += network.isApActive() ? network.apIp().toString() : String("unavailable");
  out += F("\",\"connected_stations\":");
  out += String(network.connectedStations());
  out += F(",\"phone_connected\":");
  out += network.isPhoneConnected() ? F("true") : F("false");
  out += F(",\"sta_connected\":");
  out += network.isStaConnected() ? F("true") : F("false");

  // Environmental sensor
  out += F("},\"sensors\":{\"bme280\":{\"status\":\"");
  out += sensorStatusToString(b.status);
  out += F("\",\"sensor_model\":\"");
  out += b.model;
  out += F("\",\"temperature_c\":");
  appendJsonFloatOrNull(out, b.temperatureC, 2, b.valid);
  out += F(",\"humidity_percent\":");
  appendJsonFloatOrNull(out, b.humidityPercent, 2, b.valid && b.humidityValid);
  out += F(",\"pressure_hpa\":");
  appendJsonFloatOrNull(out, b.pressureHpa, 2, b.valid);
  out += F(",\"updated_ms_ago\":");
  if (b.valid && nowMs >= b.lastUpdateMs) {
    out += String(nowMs - b.lastUpdateMs);
  } else {
    out += F("null");
  }

  // MPU6050
  out += F("},\"mpu6050\":{\"status\":\"");
  out += sensorStatusToString(m.status);
  out += F("\",\"calibrated\":");
  out += m.calibrated ? F("true") : F("false");
  out += F(",\"accel_x_g\":");
  appendJsonFloatOrNull(out, m.accelXg, 3, m.valid);
  out += F(",\"accel_y_g\":");
  appendJsonFloatOrNull(out, m.accelYg, 3, m.valid);
  out += F(",\"accel_z_g\":");
  appendJsonFloatOrNull(out, m.accelZg, 3, m.valid);
  out += F(",\"accel_magnitude_g\":");
  appendJsonFloatOrNull(out, m.accelMagnitudeG, 3, m.valid);
  out += F(",\"gyro_x_dps\":");
  appendJsonFloatOrNull(out, m.gyroXdps, 2, m.valid);
  out += F(",\"gyro_y_dps\":");
  appendJsonFloatOrNull(out, m.gyroYdps, 2, m.valid);
  out += F(",\"gyro_z_dps\":");
  appendJsonFloatOrNull(out, m.gyroZdps, 2, m.valid);
  out += F(",\"motion_state\":\"");
  out += (alerts.isPossibleFallEscalated() || alerts.isFallWakeCheckActive())
           ? "possible_anomaly"
           : m.motionState;
  out += F("\",\"fall_state\":\"");
  out += fallStateToString(alerts.fallState());

  // MAX30102 (optional)
  out += F("\"},\"max30102\":{\"status\":\"");
  out += sensorStatusToString(p.status);
  out += F("\",\"contact_detected\":");
  out += p.contactDetected ? F("true") : F("false");
  out += F(",\"signal_quality\":\"");
  out += p.signalQuality;
  out += F("\",\"heart_rate_bpm\":");
  if (p.measurementValid) out += String(p.heartRateBpm); else out += F("null");
  out += F(",\"spo2_percent\":");
  if (p.measurementValid) out += String(p.spo2Percent); else out += F("null");
  out += F(",\"measurement_valid\":");
  out += p.measurementValid ? F("true") : F("false");

  // Alerts
  out += F("}},\"alerts\":{\"overall_level\":\"");
  out += alertLevelToString(alerts.level());
  out += F("\",\"sos_active\":");
  out += sos.isActive() ? F("true") : F("false");
  out += F(",\"possible_fall_active\":");
  out += alerts.isPossibleFallEscalated() ? F("true") : F("false");
  out += F(",\"fall_wake_check_active\":");
  out += alerts.isFallWakeCheckActive() ? F("true") : F("false");
  out += F(",\"env_caution_active\":");
  out += alerts.isEnvCautionActive() ? F("true") : F("false");
  out += F(",\"device_issue_active\":");
  out += alerts.isDeviceIssueActive() ? F("true") : F("false");
  out += F(",\"active_alerts\":[");
  bool firstAlert = true;
  if (sos.isActive()) {
    out += F("\"Manual SOS active\"");
    firstAlert = false;
  }
  if (alerts.isPossibleFallEscalated()) {
    if (!firstAlert) out += ',';
    out += F("\"Possible fall / movement anomaly - verify with worker\"");
    firstAlert = false;
  } else if (alerts.isFallWakeCheckActive()) {
    if (!firstAlert) out += ',';
    out += F("\"Movement anomaly local buzzer check active\"");
    firstAlert = false;
  }
  if (alerts.isEnvCautionActive()) {
    if (!firstAlert) out += ',';
    out += F("\"Prototype environmental threshold exceeded (fans ON)\"");
    firstAlert = false;
  }
  if (alerts.isDeviceIssueActive()) {
    if (!firstAlert) out += ',';
    out += F("\"Required sensor unavailable\"");
  }
  out += ']';

  // Actuators, settings, cloud & power
  out += F("},\"actuators\":{\"buzzer_active\":");
  out += actuators.isBuzzerActive() ? F("true") : F("false");
  out += F(",\"led_state\":\"");
  out += actuators.ledState();
  out += F("\",\"fan_1_on\":");
  out += actuators.isFanOn() ? F("true") : F("false");
  out += F(",\"fan_2_on\":");
  out += actuators.isFanOn() ? F("true") : F("false");
  out += F(",\"fans_mode\":\"auto_on_caution\"}");
  out += F(",\"settings\":{\"caution_temp_c\":");
  out += String(alerts.cautionTempC(), 1);
  out += F(",\"min_temp_c\":");
  out += String(DEMO_CAUTION_TEMP_MIN_C, 0);
  out += F(",\"max_temp_c\":");
  out += String(DEMO_CAUTION_TEMP_MAX_C, 0);
  out += '}';
  out += F(",\"cloud\":{\"firebase_enabled\":");
  out += firebase.isEnabled() ? F("true") : F("false");
  out += F(",\"firebase_connected\":");
  out += firebase.isConnected() ? F("true") : F("false");
  out += F(",\"last_http_code\":");
  out += String(firebase.lastHttpCode());
  out += F("},\"power\":{\"battery_status\":\"Not monitored\"}}");
}

inline void buildEventsJson(String& out, unsigned long nowMs, const EventLog& events) {
  out = "";
  out.reserve(768);
  out += F("{\"uptime_seconds\":");
  out += String(nowMs / 1000UL);
  out += F(",\"events\":[");

  uint8_t n = events.count();
  SafeHaloEvent ev;
  for (uint8_t i = 0; i < n; i++) {
    if (!events.getRecent(i, ev)) continue;
    if (i > 0) out += ',';
    out += F("{\"uptime_seconds\":");
    out += String(ev.uptimeSeconds);
    out += F(",\"level\":");
    appendJsonEscaped(out, ev.level);
    out += F(",\"code\":");
    appendJsonEscaped(out, ev.code);
    out += F(",\"message\":");
    appendJsonEscaped(out, ev.message);
    out += '}';
  }
  out += F("]}");
}

inline void registerRoutes(NetworkManager& network,
                           const SensorManager& sensors,
                           AlertManager& alerts,
                           SOSManager& sos,
                           const ActuatorManager& actuators,
                           FirebaseManager& firebase,
                           EventLog& events) {
  ESP8266WebServer& server = network.server();

  server.on("/", HTTP_GET, [&server]() {
    server.sendHeader(F("Cache-Control"), F("no-store"));
    server.send_P(200, "text/html; charset=utf-8", DASHBOARD_INDEX_HTML);
  });

  server.on("/styles.css", HTTP_GET, [&server]() {
    server.sendHeader(F("Cache-Control"), F("no-store"));
    server.send_P(200, "text/css; charset=utf-8", DASHBOARD_STYLES_CSS);
  });

  server.on("/app.js", HTTP_GET, [&server]() {
    server.sendHeader(F("Cache-Control"), F("no-store"));
    server.send_P(200, "application/javascript; charset=utf-8", DASHBOARD_APP_JS);
  });

  server.on("/api/status", HTTP_GET, [&server, &sensors, &alerts, &sos, &actuators, &network, &firebase]() {
    String json;
    buildStatusJson(json, millis(), sensors, alerts, sos, actuators, network, firebase);
    server.sendHeader(F("Cache-Control"), F("no-store"));
    server.send(200, F("application/json"), json);
  });

  server.on("/api/events", HTTP_GET, [&server, &events]() {
    String json;
    buildEventsJson(json, millis(), events);
    server.sendHeader(F("Cache-Control"), F("no-store"));
    server.send(200, F("application/json"), json);
  });

  server.on("/api/sos/acknowledge", HTTP_POST, [&server, &sos, &alerts, &events]() {
    unsigned long nowMs = millis();
    bool clearedSos = sos.acknowledge(nowMs, events, "dashboard");
    bool clearedFall = alerts.acknowledgeFall(nowMs, events, "dashboard");
    String resp = F("{\"ok\":true,\"acknowledged\":");
    resp += (clearedSos || clearedFall) ? F("true") : F("false");
    resp += F(",\"sos_active\":");
    resp += sos.isActive() ? F("true") : F("false");
    resp += F(",\"possible_fall_active\":");
    resp += alerts.isPossibleFallEscalated() ? F("true") : F("false");
    resp += '}';
    server.sendHeader(F("Cache-Control"), F("no-store"));
    server.send(200, F("application/json"), resp);
  });

  server.on("/api/settings/temp", HTTP_POST, [&server, &alerts, &firebase, &events]() {
    if (!server.hasArg(F("c"))) {
      server.send(400, F("application/json"), F("{\"ok\":false,\"error\":\"missing_c\"}"));
      return;
    }
    float tempC = server.arg(F("c")).toFloat();
    if (!alerts.setCautionTempC(tempC, millis(), events, "dashboard")) {
      server.send(400, F("application/json"), F("{\"ok\":false,\"error\":\"out_of_range\"}"));
      return;
    }
    firebase.setSyncedCautionTemp(alerts.cautionTempC());
    String resp = F("{\"ok\":true,\"caution_temp_c\":");
    resp += String(alerts.cautionTempC(), 1);
    resp += '}';
    server.sendHeader(F("Cache-Control"), F("no-store"));
    server.send(200, F("application/json"), resp);
  });

  server.onNotFound([&server]() {
    server.send(404, F("application/json"), F("{\"error\":\"not_found\"}"));
  });
}

} // namespace SafeHaloApi

#endif // SAFEHALO_API_H
