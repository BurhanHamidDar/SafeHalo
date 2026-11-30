#include <Arduino.h>
#include "Config.h"
#include "PinMap.h"
#include "EventLog.h"
#include "SensorManager.h"
#include "SOSManager.h"
#include "AlertManager.h"
#include "ActuatorManager.h"
#include "NetworkManager.h"
#include "FirebaseManager.h"
#include "Api.h"

EventLog eventLog;
SensorManager sensorManager;
SOSManager sosManager;
AlertManager alertManager;
ActuatorManager actuatorManager;
NetworkManager networkManager;
FirebaseManager firebaseManager;

unsigned long lastReportMs = 0;
uint32_t lastEventRevision = 0;
bool jsonOutputMode = false;

void handleSerialCommands(unsigned long nowMs) {
  while (Serial.available() > 0) {
    char cmd = (char)Serial.read();
    if (cmd == 'j' || cmd == 'J') {
      jsonOutputMode = !jsonOutputMode;
      Serial.print(F("[CMD] Output mode: "));
      Serial.println(jsonOutputMode ? F("JSON") : F("HUMAN"));
    } else if (cmd == 'c' || cmd == 'C') {
      sensorManager.recalibrateMPU();
    } else if (cmd == 's' || cmd == 'S') {
      Serial.println(F("[CMD] Re-initializing sensors..."));
      sensorManager.begin();
    } else if (cmd == 't' || cmd == 'T') {
      actuatorManager.startSelfTest(nowMs);
    } else if (cmd == 'z' || cmd == 'Z') {
      actuatorManager.toggleBuzzerPolarity();
    } else if (cmd == 'a' || cmd == 'A') {
      bool clearedSos = sosManager.acknowledge(nowMs, eventLog, "serial");
      bool clearedFall = alertManager.acknowledgeFall(nowMs, eventLog, "serial");
      if (!clearedSos && !clearedFall) {
        Serial.println(F("[CMD] No active SOS or fall alert to acknowledge"));
      }
    } else if (cmd == 'e' || cmd == 'E') {
      sosManager.triggerFromCommand(nowMs, eventLog);
    } else if (cmd == 'f' || cmd == 'F') {
      actuatorManager.toggleFanBenchTest(nowMs, eventLog, "serial");
    }
  }
}

void setup() {
  // Initialize safe actuator outputs immediately before anything else
  actuatorManager.begin();

  Serial.begin(SAFEHALO_SERIAL_BAUD);
  delay(1500);

  Serial.println();
  Serial.println(F("================================================"));
  Serial.print(F("  "));
  Serial.print(SAFEHALO_DEVICE_NAME);
  Serial.print(F(" Firmware v"));
  Serial.println(SAFEHALO_FIRMWARE_VERSION);
  Serial.println(F("  Sensors + SOS + Fall Check + Auto Fans + Cloud"));
  Serial.println(F("  Cmds: [t] test LED/buzz, [f] fan test, [z] buzzer mode,"));
  Serial.println(F("        [e] SOS, [a] ack SOS/fall, [j] JSON, [c] cal, [s] scan"));
  Serial.println(F("================================================"));

  sosManager.begin();
  alertManager.begin();
  sensorManager.begin();

  SafeHaloApi::registerRoutes(networkManager, sensorManager, alertManager,
                              sosManager, actuatorManager, firebaseManager, eventLog);
  networkManager.begin(eventLog);
  firebaseManager.begin();

  eventLog.add(millis(), "info", "boot_complete", "SafeHalo v1.0.0 initialized");
  lastReportMs = millis();
}

void loop() {
  unsigned long nowMs = millis();

  handleSerialCommands(nowMs);
  networkManager.update(eventLog);
  sensorManager.update(nowMs);
  sosManager.update(nowMs, eventLog);
  alertManager.update(nowMs, sensorManager.bme(), sensorManager.mpu(),
                      sosManager.isActive(), eventLog);
  actuatorManager.update(nowMs, alertManager.level());

  if (eventLog.revision() != lastEventRevision) {
    lastEventRevision = eventLog.revision();
    firebaseManager.markEventsDirty();
  }

  bool emergencyNow = sosManager.isActive() || alertManager.isPossibleFallEscalated();
  firebaseManager.update(
    nowMs,
    networkManager.isStaConnected(),
    emergencyNow,
    alertManager.cautionTempC(),
    [&](String& out) {
      SafeHaloApi::buildStatusJson(out, nowMs, sensorManager, alertManager,
                                   sosManager, actuatorManager, networkManager, firebaseManager);
    },
    [&](String& out) {
      SafeHaloApi::buildEventsJson(out, nowMs, eventLog);
    },
    [&]() {
      unsigned long t = millis();
      sosManager.acknowledge(t, eventLog, "firebase");
      alertManager.acknowledgeFall(t, eventLog, "firebase");
    },
    [&](float newTempC) {
      alertManager.setCautionTempC(newTempC, millis(), eventLog, "firebase");
    }
  );

  if (nowMs - lastReportMs >= SERIAL_REPORT_INTERVAL_MS) {
    lastReportMs = nowMs;
    if (jsonOutputMode) {
      String json;
      SafeHaloApi::buildStatusJson(json, nowMs, sensorManager, alertManager,
                                   sosManager, actuatorManager, networkManager, firebaseManager);
      Serial.println(json);
    } else {
      sensorManager.printHumanReport(nowMs, alertLevelToString(alertManager.level()),
                                     sosManager.isActive(),
                                     sosManager.isButtonPressed(),
                                     actuatorManager.isBuzzerActive(),
                                     actuatorManager.isFanOn(),
                                     actuatorManager.ledState(),
                                     networkManager.isStaConnected(),
                                     firebaseManager.isConnected());
    }
  }
}
