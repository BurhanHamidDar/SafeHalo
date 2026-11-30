#ifndef SAFEHALO_SENSOR_TYPES_H
#define SAFEHALO_SENSOR_TYPES_H

#include <Arduino.h>

enum SensorStatus {
  SENSOR_INITIALISING = 0,
  SENSOR_CONNECTED,
  SENSOR_NOT_CONNECTED,
  SENSOR_READ_ERROR,
  SENSOR_DATA_INVALID,
  SENSOR_WAITING_FOR_CONTACT,
  SENSOR_POOR_SIGNAL
};

inline const char* sensorStatusToString(SensorStatus status) {
  switch (status) {
    case SENSOR_INITIALISING:        return "initialising";
    case SENSOR_CONNECTED:           return "connected";
    case SENSOR_NOT_CONNECTED:       return "not_connected";
    case SENSOR_READ_ERROR:          return "read_error";
    case SENSOR_DATA_INVALID:        return "data_invalid";
    case SENSOR_WAITING_FOR_CONTACT: return "waiting_for_contact";
    case SENSOR_POOR_SIGNAL:         return "poor_signal";
    default:                         return "unknown";
  }
}

struct BME280Data {
  SensorStatus status = SENSOR_INITIALISING;
  uint8_t address = 0;
  const char* model = "none";
  bool isBmp280 = false;
  bool valid = false;
  bool humidityValid = false;
  float temperatureC = NAN;
  float humidityPercent = NAN;
  float pressureHpa = NAN;
  unsigned long lastUpdateMs = 0;
  uint8_t consecutiveErrors = 0;
};

struct MPU6050Data {
  SensorStatus status = SENSOR_INITIALISING;
  uint8_t address = 0;
  uint8_t whoAmI = 0;
  bool valid = false;
  bool calibrating = false;
  bool calibrated = false;
  float accelXg = 0.0f;
  float accelYg = 0.0f;
  float accelZg = 0.0f;
  float accelMagnitudeG = 0.0f;
  float gyroXdps = 0.0f;
  float gyroYdps = 0.0f;
  float gyroZdps = 0.0f;
  float gyroBiasX = 0.0f;
  float gyroBiasY = 0.0f;
  float gyroBiasZ = 0.0f;
  const char* motionState = "unknown";
  unsigned long lastUpdateMs = 0;
  uint8_t consecutiveErrors = 0;
};

struct MAX30102Data {
  SensorStatus status = SENSOR_INITIALISING;
  uint8_t address = 0;
  uint8_t partId = 0;
  bool contactDetected = false;
  bool measurementValid = false;
  const char* signalQuality = "unavailable";
  uint32_t lastIrRaw = 0;
  uint32_t lastRedRaw = 0;
  int32_t heartRateBpm = 0;
  int32_t spo2Percent = 0;
  unsigned long lastUpdateMs = 0;
};

#endif // SAFEHALO_SENSOR_TYPES_H
