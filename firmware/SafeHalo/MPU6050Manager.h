#ifndef SAFEHALO_MPU6050_MANAGER_H
#define SAFEHALO_MPU6050_MANAGER_H

#include <Wire.h>
#include <math.h>
#include "Config.h"
#include "SensorTypes.h"

class MPU6050Manager {
public:
  bool begin() {
    data_ = MPU6050Data();
    data_.status = SENSOR_INITIALISING;

    uint8_t foundAddr = 0;
    const uint8_t candidates[2] = { 0x68, 0x69 };
    for (uint8_t i = 0; i < 2; i++) {
      Wire.beginTransmission(candidates[i]);
      if (Wire.endTransmission() == 0) {
        foundAddr = candidates[i];
        break;
      }
    }

    if (foundAddr == 0) {
      data_.status = SENSOR_NOT_CONNECTED;
      Serial.println(F("[WARN] MPU6050 not detected at 0x68 or 0x69"));
      return false;
    }

    data_.address = foundAddr;

    // Read WHO_AM_I register (0x75) for diagnostics
    uint8_t who = 0;
    if (!readRegister(0x75, who)) {
      data_.status = SENSOR_READ_ERROR;
      Serial.println(F("[ERROR] MPU6050 WHO_AM_I read failed"));
      return false;
    }
    data_.whoAmI = who;

    // Wake up MPU6050 and configure full-scale ranges (matches verified baseline)
    if (!writeRegister(0x6B, 0x00) || // PWR_MGMT_1: wake up
        !writeRegister(0x1C, 0x00) || // ACCEL_CONFIG: +/- 2g
        !writeRegister(0x1B, 0x00)) { // GYRO_CONFIG: +/- 250 deg/s
      data_.status = SENSOR_READ_ERROR;
      Serial.println(F("[ERROR] MPU6050 configuration write failed"));
      return false;
    }

    data_.status = SENSOR_CONNECTED;
    Serial.print(F("[OK] MPU6050 detected at 0x"));
    Serial.print(data_.address, HEX);
    Serial.print(F(" (WHO_AM_I=0x"));
    Serial.print(data_.whoAmI, HEX);
    Serial.println(F(")"));

    startCalibration();
    return true;
  }

  void startCalibration() {
    if (data_.status == SENSOR_NOT_CONNECTED) {
      return;
    }
    data_.calibrating = true;
    data_.calibrated = false;
    calSampleCount_ = 0;
    calSumGx_ = 0.0f;
    calSumGy_ = 0.0f;
    calSumGz_ = 0.0f;
    lastCalSampleMs_ = 0;
    Serial.println(F("[INFO] MPU6050 gyro calibration starting (~1s): keep sensor stationary"));
  }

  void update(unsigned long nowMs) {
    if (data_.status == SENSOR_NOT_CONNECTED) {
      return;
    }

    if (data_.calibrating) {
      if (nowMs >= lastCalSampleMs_ && (nowMs - lastCalSampleMs_ >= MPU6050_CAL_INTERVAL_MS)) {
        lastCalSampleMs_ = nowMs;
        stepCalibration();
      }
      return;
    }

    if (nowMs >= lastSampleMs_ && (nowMs - lastSampleMs_ >= MPU6050_SAMPLE_INTERVAL_MS)) {
      lastSampleMs_ = nowMs;
      sampleNow();
    }

    unsigned long checkMs = millis();
    if (data_.valid && checkMs >= data_.lastUpdateMs &&
        (checkMs - data_.lastUpdateMs > SENSOR_STALE_TIMEOUT_MS)) {
      data_.valid = false;
      data_.motionState = "unknown";
      data_.status = SENSOR_READ_ERROR;
    }
  }

  const MPU6050Data& data() const { return data_; }
  uint8_t lastTxError() const { return lastTxError_; }
  uint8_t lastRxCount() const { return lastRxCount_; }

private:
  MPU6050Data data_;
  unsigned long lastSampleMs_ = 0;
  unsigned long lastCalSampleMs_ = 0;
  uint16_t calSampleCount_ = 0;
  float calSumGx_ = 0.0f;
  float calSumGy_ = 0.0f;
  float calSumGz_ = 0.0f;
  uint8_t lastTxError_ = 0;
  uint8_t lastRxCount_ = 0;
  bool errorLogged_ = false;

  bool writeRegister(uint8_t reg, uint8_t value) {
    Wire.beginTransmission(data_.address);
    Wire.write(reg);
    Wire.write(value);
    return Wire.endTransmission() == 0;
  }

  bool readRegister(uint8_t reg, uint8_t& value) {
    Wire.beginTransmission(data_.address);
    Wire.write(reg);
    if (Wire.endTransmission(false) != 0) {
      return false;
    }
    if (Wire.requestFrom(data_.address, (uint8_t)1) != 1) {
      return false;
    }
    value = Wire.read();
    return true;
  }

  bool readRaw(int16_t& ax, int16_t& ay, int16_t& az,
               int16_t& gx, int16_t& gy, int16_t& gz) {
    Wire.beginTransmission(data_.address);
    Wire.write(0x3B);
    lastTxError_ = Wire.endTransmission(true);
    if (lastTxError_ != 0) {
      lastRxCount_ = 0;
      return false;
    }
    lastRxCount_ = Wire.requestFrom(data_.address, (uint8_t)14);
    if (lastRxCount_ != 14) {
      return false;
    }

    ax = (int16_t)((Wire.read() << 8) | Wire.read());
    ay = (int16_t)((Wire.read() << 8) | Wire.read());
    az = (int16_t)((Wire.read() << 8) | Wire.read());

    // Skip on-chip temperature registers (0x41, 0x42)
    Wire.read();
    Wire.read();

    gx = (int16_t)((Wire.read() << 8) | Wire.read());
    gy = (int16_t)((Wire.read() << 8) | Wire.read());
    gz = (int16_t)((Wire.read() << 8) | Wire.read());
    return true;
  }

  void stepCalibration() {
    int16_t ax, ay, az, gx, gy, gz;
    if (!readRaw(ax, ay, az, gx, gy, gz)) {
      data_.calibrating = false;
      data_.calibrated = false;
      data_.status = SENSOR_READ_ERROR;
      Serial.println(F("[WARN] MPU6050 read failed during calibration"));
      return;
    }

    float axG = ax / MPU6050_ACCEL_LSB_PER_G;
    float ayG = ay / MPU6050_ACCEL_LSB_PER_G;
    float azG = az / MPU6050_ACCEL_LSB_PER_G;
    float magG = sqrtf(axG * axG + ayG * ayG + azG * azG);

    float gxDps = gx / MPU6050_GYRO_LSB_PER_DPS;
    float gyDps = gy / MPU6050_GYRO_LSB_PER_DPS;
    float gzDps = gz / MPU6050_GYRO_LSB_PER_DPS;

    // Abort calibration if sensor is moving noticeably rather than storing bad bias
    if (magG < MPU6050_CAL_MIN_ACCEL_G || magG > MPU6050_CAL_MAX_ACCEL_G ||
        fabsf(gxDps) > MPU6050_CAL_MAX_GYRO_DPS ||
        fabsf(gyDps) > MPU6050_CAL_MAX_GYRO_DPS ||
        fabsf(gzDps) > MPU6050_CAL_MAX_GYRO_DPS) {
      data_.calibrating = false;
      data_.calibrated = false;
      Serial.println(F("[WARN] MPU6050 moved during calibration; using 0 bias (send 'c' while still to retry)"));
      return;
    }

    calSumGx_ += gxDps;
    calSumGy_ += gyDps;
    calSumGz_ += gzDps;
    calSampleCount_++;

    if (calSampleCount_ >= MPU6050_CAL_SAMPLES) {
      data_.gyroBiasX = calSumGx_ / (float)calSampleCount_;
      data_.gyroBiasY = calSumGy_ / (float)calSampleCount_;
      data_.gyroBiasZ = calSumGz_ / (float)calSampleCount_;
      data_.calibrating = false;
      data_.calibrated = true;
      Serial.print(F("[OK] MPU6050 gyro bias calibrated (dps offsets: "));
      Serial.print(data_.gyroBiasX, 2);
      Serial.print(F(", "));
      Serial.print(data_.gyroBiasY, 2);
      Serial.print(F(", "));
      Serial.print(data_.gyroBiasZ, 2);
      Serial.println(F(")"));
      sampleNow();
    }
  }

  void sampleNow() {
    int16_t ax, ay, az, gx, gy, gz;
    if (!readRaw(ax, ay, az, gx, gy, gz)) {
      if (data_.consecutiveErrors < 255) {
        data_.consecutiveErrors++;
      }
      if (data_.consecutiveErrors >= SENSOR_MAX_CONSECUTIVE_ERRORS) {
        data_.valid = false;
        data_.motionState = "unknown";
        data_.status = SENSOR_READ_ERROR;
        if (!errorLogged_) {
          errorLogged_ = true;
          Serial.print(F("[ERROR] MPU6050 read_error (txErr="));
          Serial.print(lastTxError_);
          Serial.print(F(" rx="));
          Serial.print(lastRxCount_);
          Serial.println(F(")"));
        }
      }
      return;
    }

    float accelX = ax / MPU6050_ACCEL_LSB_PER_G;
    float accelY = ay / MPU6050_ACCEL_LSB_PER_G;
    float accelZ = az / MPU6050_ACCEL_LSB_PER_G;
    float magG = sqrtf(accelX * accelX + accelY * accelY + accelZ * accelZ);

    float gyroX = (gx / MPU6050_GYRO_LSB_PER_DPS) - data_.gyroBiasX;
    float gyroY = (gy / MPU6050_GYRO_LSB_PER_DPS) - data_.gyroBiasY;
    float gyroZ = (gz / MPU6050_GYRO_LSB_PER_DPS) - data_.gyroBiasZ;

    if (!isfinite(magG) || !isfinite(gyroX) || !isfinite(gyroY) || !isfinite(gyroZ)) {
      data_.valid = false;
      data_.motionState = "unknown";
      data_.status = SENSOR_DATA_INVALID;
      return;
    }

    data_.accelXg = accelX;
    data_.accelYg = accelY;
    data_.accelZg = accelZ;
    data_.accelMagnitudeG = magG;
    data_.gyroXdps = gyroX;
    data_.gyroYdps = gyroY;
    data_.gyroZdps = gyroZ;

    float accelDelta = fabsf(magG - 1.0f);
    float maxGyro = max(fabsf(gyroX), max(fabsf(gyroY), fabsf(gyroZ)));
    if (accelDelta <= MPU6050_STATIONARY_ACCEL_DELTA_G &&
        maxGyro <= MPU6050_STATIONARY_GYRO_DPS) {
      data_.motionState = "stationary";
    } else {
      data_.motionState = "moving";
    }

    data_.valid = true;
    data_.consecutiveErrors = 0;
    errorLogged_ = false;
    data_.lastUpdateMs = millis();
    data_.status = SENSOR_CONNECTED;
  }
};

#endif // SAFEHALO_MPU6050_MANAGER_H
