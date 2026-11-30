#ifndef SAFEHALO_SENSOR_MANAGER_H
#define SAFEHALO_SENSOR_MANAGER_H

#include <Wire.h>
#include "Config.h"
#include "PinMap.h"
#include "SensorTypes.h"
#include "BME280Manager.h"
#include "MPU6050Manager.h"
#include "MAX30102Manager.h"

class SensorManager {
public:
  void begin() {
    Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
    Wire.setClock(SAFEHALO_I2C_CLOCK_HZ);

    scanI2CBus();

    bme280_.begin();
    mpu6050_.begin();
    max30102_.begin();
  }

  void update(unsigned long nowMs) {
    bme280_.update(nowMs);
    mpu6050_.update(nowMs);
    max30102_.update(nowMs);
  }

  void recalibrateMPU() {
    mpu6050_.startCalibration();
  }

  const BME280Data& bme() const { return bme280_.data(); }
  const MPU6050Data& mpu() const { return mpu6050_.data(); }
  const MAX30102Data& max30102() const { return max30102_.data(); }

  void scanI2CBus() {
    Serial.print(F("[I2C] Scanning SDA=D2(GPIO4), SCL=D1(GPIO5) ... found:"));
    i2cScanSummary_[0] = '\0';
    size_t pos = 0;
    uint8_t count = 0;
    for (uint8_t addr = 0x03; addr <= 0x77; addr++) {
      Wire.beginTransmission(addr);
      if (Wire.endTransmission() == 0) {
        Serial.print(F(" 0x"));
        if (addr < 0x10) Serial.print('0');
        Serial.print(addr, HEX);
        if (pos + 6 < sizeof(i2cScanSummary_)) {
          pos += snprintf(i2cScanSummary_ + pos, sizeof(i2cScanSummary_) - pos,
                          "%s0x%02X", (count > 0 ? "," : ""), addr);
        }
        count++;
      }
      yield();
    }
    if (count == 0) {
      Serial.print(F(" (none)"));
      snprintf(i2cScanSummary_, sizeof(i2cScanSummary_), "none");
    }
    Serial.println();
  }

  void printHumanReport(unsigned long nowMs,
                        const char* alertLevel,
                        bool sosActive,
                        bool buttonPressed,
                        bool buzzerActive,
                        bool fanOn,
                        const char* ledState,
                        bool staConnected,
                        bool fbConnected) const {
    const BME280Data& b = bme280_.data();
    const MPU6050Data& m = mpu6050_.data();
    const MAX30102Data& p = max30102_.data();

    Serial.println(F("========== SAFEHALO STATUS =========="));
    Serial.print(F("Uptime: "));
    Serial.print(nowMs / 1000UL);
    Serial.print(F(" s | Alert="));
    Serial.print(alertLevel);
    Serial.print(F(" | SOS="));
    Serial.print(sosActive ? F("ACTIVE") : F("off"));
    Serial.print(F(" (btn="));
    Serial.print(buttonPressed ? F("pressed") : F("idle"));
    Serial.print(F(") | LED="));
    Serial.print(ledState);
    Serial.print(F(" | Buzzer="));
    Serial.print(buzzerActive ? F("ON") : F("off"));
    Serial.print(F(" | Fan="));
    Serial.print(fanOn ? F("ON") : F("off"));
    Serial.print(F(" | STA="));
    Serial.print(staConnected ? F("ok") : F("off"));
    Serial.print(F(" FB="));
    Serial.print(fbConnected ? F("ok") : F("off"));
    Serial.print(F(" | Heap="));
    Serial.print(ESP.getFreeHeap());
    Serial.println(F(" B"));

    // Environmental (BME280 or BMP280 fallback)
    Serial.print(F("[ENV:"));
    Serial.print(b.model);
    Serial.print(F("] status="));
    Serial.print(sensorStatusToString(b.status));
    if (b.valid) {
      Serial.print(F(" addr=0x"));
      Serial.print(b.address, HEX);
      Serial.print(F(" T="));
      Serial.print(b.temperatureC, 2);
      Serial.print(F(" C, H="));
      if (b.humidityValid) {
        Serial.print(b.humidityPercent, 2);
        Serial.print(F(" %"));
      } else {
        Serial.print(F("unavailable(BMP280)"));
      }
      Serial.print(F(", P="));
      Serial.print(b.pressureHpa, 2);
      Serial.print(F(" hPa, age="));
      Serial.print(nowMs - b.lastUpdateMs);
      Serial.println(F(" ms"));
    } else {
      Serial.print(F(" (readings unavailable; "));
      Serial.print(bme280_.probeNote());
      Serial.print(F("; i2c=["));
      Serial.print(i2cScanSummary_);
      Serial.println(F("])"));
    }

    // MPU6050
    Serial.print(F("[MPU6050] status="));
    Serial.print(sensorStatusToString(m.status));
    Serial.print(F(" cal="));
    Serial.print(m.calibrating ? F("calibrating") : (m.calibrated ? F("yes") : F("uncalibrated")));
    if (m.valid) {
      Serial.print(F(" addr=0x"));
      Serial.print(m.address, HEX);
      Serial.print(F(" A=("));
      Serial.print(m.accelXg, 2); Serial.print(F(","));
      Serial.print(m.accelYg, 2); Serial.print(F(","));
      Serial.print(m.accelZg, 2);
      Serial.print(F(")g |a|="));
      Serial.print(m.accelMagnitudeG, 2);
      Serial.print(F("g G=("));
      Serial.print(m.gyroXdps, 2); Serial.print(F(","));
      Serial.print(m.gyroYdps, 2); Serial.print(F(","));
      Serial.print(m.gyroZdps, 2);
      Serial.print(F(")dps state="));
      Serial.println(m.motionState);
    } else {
      Serial.print(F(" (readings unavailable"));
      if (m.status == SENSOR_READ_ERROR) {
        Serial.print(F(", txErr="));
        Serial.print(mpu6050_.lastTxError());
        Serial.print(F(" rx="));
        Serial.print(mpu6050_.lastRxCount());
      }
      Serial.println(F(")"));
    }

    // MAX30102 (optional)
    Serial.print(F("[MAX30102] status="));
    Serial.print(sensorStatusToString(p.status));
    Serial.print(F(" contact="));
    Serial.print(p.contactDetected ? F("true") : F("false"));
    Serial.print(F(" quality="));
    Serial.print(p.signalQuality);
    if (p.measurementValid) {
      Serial.print(F(" HR="));
      Serial.print(p.heartRateBpm);
      Serial.print(F(" bpm SpO2="));
      Serial.print(p.spo2Percent);
      Serial.println(F(" %"));
    } else {
      Serial.println(F(" HR=unavailable SpO2=unavailable"));
    }
    Serial.println(F("====================================="));
  }

  // JSON serialization is centralized in Api.h (SafeHaloApi::buildStatusJson)

private:
  BME280Manager bme280_;
  MPU6050Manager mpu6050_;
  MAX30102Manager max30102_;
  char i2cScanSummary_[48] = "none";
};

#endif // SAFEHALO_SENSOR_MANAGER_H
