#ifndef SAFEHALO_BME280_MANAGER_H
#define SAFEHALO_BME280_MANAGER_H

#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_BMP280.h>
#include <math.h>
#include "Config.h"
#include "SensorTypes.h"

class BME280Manager {
public:
  BME280Manager() : bmp_(&Wire) {}

  bool begin() {
    data_ = BME280Data();
    data_.status = SENSOR_INITIALISING;
    probeNote_[0] = '\0';

    // 1. Try genuine BME280 (chip ID 0x60: temperature + humidity + pressure)
    for (uint8_t addr : { (uint8_t)0x76, (uint8_t)0x77 }) {
      if (bme_.begin(addr, &Wire)) {
        data_.address = addr;
        data_.model = "BME280";
        data_.isBmp280 = false;
        data_.status = SENSOR_CONNECTED;
        Serial.print(F("[OK] BME280 detected at 0x"));
        Serial.println(addr, HEX);
        sampleNow();
        return true;
      }
    }

    // 2. Fallback: detect BMP280 (chip ID 0x58: temperature + pressure only; no humidity)
    for (uint8_t addr : { (uint8_t)0x76, (uint8_t)0x77 }) {
      if (bmp_.begin(addr, BMP280_CHIPID)) {
        data_.address = addr;
        data_.model = "BMP280";
        data_.isBmp280 = true;
        data_.status = SENSOR_CONNECTED;
        Serial.print(F("[WARN] BMP280 (chipID=0x58) detected at 0x"));
        Serial.print(addr, HEX);
        Serial.println(F(" instead of BME280 (0x60): temp & pressure OK, humidity unavailable"));
        sampleNow();
        return true;
      }
    }

    data_.status = SENSOR_NOT_CONNECTED;
    data_.model = "none";
    for (uint8_t addr : { (uint8_t)0x76, (uint8_t)0x77 }) {
      Wire.beginTransmission(addr);
      if (Wire.endTransmission() == 0) {
        Wire.beginTransmission(addr);
        Wire.write(0xD0);
        if (Wire.endTransmission(true) == 0 && Wire.requestFrom(addr, (uint8_t)1) == 1) {
          uint8_t chipId = Wire.read();
          snprintf(probeNote_, sizeof(probeNote_), "0x%02X chipID=0x%02X", addr, chipId);
          Serial.print(F("[WARN] Unknown sensor ACKed at 0x"));
          Serial.print(addr, HEX);
          Serial.print(F(" with chipID=0x"));
          Serial.println(chipId, HEX);
        }
      }
    }
    if (probeNote_[0] == '\0') {
      snprintf(probeNote_, sizeof(probeNote_), "no ACK at 0x76/0x77");
    }
    Serial.println(F("[WARN] Neither BME280 nor BMP280 detected at 0x76 or 0x77"));
    return false;
  }

  void update(unsigned long nowMs) {
    if (data_.status == SENSOR_NOT_CONNECTED) {
      return;
    }

    if (nowMs >= lastAttemptMs_ && (nowMs - lastAttemptMs_ >= BME280_SAMPLE_INTERVAL_MS)) {
      sampleNow();
    }

    unsigned long checkMs = millis();
    if (data_.valid && checkMs >= data_.lastUpdateMs &&
        (checkMs - data_.lastUpdateMs > SENSOR_STALE_TIMEOUT_MS)) {
      data_.valid = false;
      data_.humidityValid = false;
      data_.status = SENSOR_READ_ERROR;
    }
  }

  const BME280Data& data() const { return data_; }
  const char* probeNote() const { return probeNote_; }

private:
  Adafruit_BME280 bme_;
  Adafruit_BMP280 bmp_;
  BME280Data data_;
  unsigned long lastAttemptMs_ = 0;
  char probeNote_[32] = "";

  bool isPlausible(float tC, float hPct, float pHpa, bool checkHumidity) const {
    if (!isfinite(tC) || !isfinite(pHpa)) {
      return false;
    }
    if (tC < -40.0f || tC > 85.0f) return false;
    if (pHpa < 300.0f || pHpa > 1100.0f) return false;
    if (checkHumidity) {
      if (!isfinite(hPct) || hPct < 0.0f || hPct > 100.0f) return false;
    }
    return true;
  }

  void sampleNow() {
    lastAttemptMs_ = millis();

    // Verify device still ACKs on I2C before reading
    Wire.beginTransmission(data_.address);
    if (Wire.endTransmission() != 0) {
      handleReadFailure(SENSOR_READ_ERROR);
      return;
    }

    float tC = NAN;
    float hPct = NAN;
    float pHpa = NAN;

    if (data_.isBmp280) {
      tC = bmp_.readTemperature();
      pHpa = bmp_.readPressure() / 100.0f;
    } else {
      tC = bme_.readTemperature();
      hPct = bme_.readHumidity();
      pHpa = bme_.readPressure() / 100.0f;
    }

    if (!isPlausible(tC, hPct, pHpa, !data_.isBmp280)) {
      handleReadFailure(SENSOR_DATA_INVALID);
      return;
    }

    data_.temperatureC = tC;
    data_.humidityPercent = hPct;
    data_.humidityValid = !data_.isBmp280;
    data_.pressureHpa = pHpa;
    data_.valid = true;
    data_.consecutiveErrors = 0;
    data_.lastUpdateMs = lastAttemptMs_;
    data_.status = SENSOR_CONNECTED;
  }

  void handleReadFailure(SensorStatus errorStatus) {
    if (data_.consecutiveErrors < 255) {
      data_.consecutiveErrors++;
    }
    if (data_.consecutiveErrors >= SENSOR_MAX_CONSECUTIVE_ERRORS) {
      data_.valid = false;
      data_.humidityValid = false;
      data_.temperatureC = NAN;
      data_.humidityPercent = NAN;
      data_.pressureHpa = NAN;
      data_.status = errorStatus;
    }
  }
};

#endif // SAFEHALO_BME280_MANAGER_H
