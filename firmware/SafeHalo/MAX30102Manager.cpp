#include "MAX30102Manager.h"
#include <spo2_algorithm.h>

bool MAX30102Manager::begin() {
  data_ = MAX30102Data();
  data_.status = SENSOR_INITIALISING;
  hardwarePresent_ = false;
  resetBuffers();

  // Probe 0x57 on shared I2C bus first without modifying clock or blocking
  Wire.beginTransmission(MAX30102_I2C_ADDRESS);
  if (Wire.endTransmission() != 0) {
    data_.status = SENSOR_NOT_CONNECTED;
    data_.signalQuality = "unavailable";
    Serial.println(F("[INFO] MAX30102 not connected at 0x57 (optional module) - continuing"));
    return false;
  }

  if (!sensor_.begin(Wire, I2C_SPEED_STANDARD, MAX30102_I2C_ADDRESS)) {
    Wire.setClock(SAFEHALO_I2C_CLOCK_HZ);
    data_.status = SENSOR_READ_ERROR;
    data_.signalQuality = "init_failed";
    Serial.println(F("[WARN] MAX30102 ACKed at 0x57 but failed driver begin()"));
    return false;
  }

  // Keep shared I2C bus at configured 100 kHz
  Wire.setClock(SAFEHALO_I2C_CLOCK_HZ);

  data_.address = MAX30102_I2C_ADDRESS;
  data_.partId = sensor_.readPartID();

  // 25 effective sps (sampleRate=100, sampleAverage=4) to match spo2_algorithm.h FreqS=25
  const byte ledBrightness = 60;
  const byte sampleAverage = 4;
  const byte ledMode = 2; // Red + IR (MAX30102 has no green LED)
  const int sampleRate = 100;
  const int pulseWidth = 411;
  const int adcRange = 4096;
  sensor_.setup(ledBrightness, sampleAverage, ledMode, sampleRate, pulseWidth, adcRange);

  hardwarePresent_ = true;
  data_.status = SENSOR_WAITING_FOR_CONTACT;
  data_.signalQuality = "waiting_for_contact";
  lastSampleMs_ = millis();

  Serial.print(F("[OK] MAX30102 detected at 0x"));
  Serial.print(data_.address, HEX);
  Serial.print(F(" (PartID=0x"));
  Serial.print(data_.partId, HEX);
  Serial.println(F(")"));
  return true;
}

void MAX30102Manager::resetBuffers() {
  sampleCount_ = 0;
  newSamplesSinceCalc_ = 0;
  data_.measurementValid = false;
  data_.heartRateBpm = 0;
  data_.spo2Percent = 0;
}

void MAX30102Manager::update(unsigned long nowMs) {
  if (!hardwarePresent_) {
    return;
  }

  if (nowMs >= lastPollMs_ && (nowMs - lastPollMs_ < MAX30102_POLL_INTERVAL_MS)) {
    return;
  }
  lastPollMs_ = nowMs;

  // Verify sensor still responds on I2C
  Wire.beginTransmission(MAX30102_I2C_ADDRESS);
  if (Wire.endTransmission() != 0) {
    hardwarePresent_ = false;
    resetBuffers();
    data_.contactDetected = false;
    data_.status = SENSOR_READ_ERROR;
    data_.signalQuality = "i2c_error";
    return;
  }

  sensor_.check();

  while (sensor_.available()) {
    uint32_t redVal = sensor_.getFIFORed();
    uint32_t irVal = sensor_.getFIFOIR();
    sensor_.nextSample();

    data_.lastRedRaw = redVal;
    data_.lastIrRaw = irVal;
    data_.lastUpdateMs = nowMs;
    lastSampleMs_ = nowMs;

    if (irVal < MAX30102_IR_CONTACT_THRESHOLD) {
      data_.contactDetected = false;
      data_.status = SENSOR_WAITING_FOR_CONTACT;
      data_.signalQuality = "no_contact";
      resetBuffers();
      continue;
    }

    data_.contactDetected = true;

    if (sampleCount_ < kBufferLen) {
      redBuffer_[sampleCount_] = redVal;
      irBuffer_[sampleCount_] = irVal;
      sampleCount_++;
      data_.status = SENSOR_WAITING_FOR_CONTACT;
      data_.signalQuality = "acquiring";

      if (sampleCount_ == kBufferLen) {
        evaluateSpo2AndHr();
        newSamplesSinceCalc_ = 0;
      }
    } else {
      for (uint8_t i = 1; i < kBufferLen; i++) {
        redBuffer_[i - 1] = redBuffer_[i];
        irBuffer_[i - 1] = irBuffer_[i];
      }
      redBuffer_[kBufferLen - 1] = redVal;
      irBuffer_[kBufferLen - 1] = irVal;
      newSamplesSinceCalc_++;

      if (newSamplesSinceCalc_ >= 25) {
        newSamplesSinceCalc_ = 0;
        evaluateSpo2AndHr();
      }
    }
  }

  unsigned long checkMs = millis();
  if (checkMs >= lastSampleMs_ && (checkMs - lastSampleMs_ > SENSOR_STALE_TIMEOUT_MS)) {
    resetBuffers();
    data_.contactDetected = false;
    data_.status = SENSOR_READ_ERROR;
    data_.signalQuality = "stale";
  }
}

void MAX30102Manager::evaluateSpo2AndHr() {
  int32_t spo2 = 0;
  int8_t validSpo2 = 0;
  int32_t heartRate = 0;
  int8_t validHeartRate = 0;

  maxim_heart_rate_and_oxygen_saturation(
    irBuffer_,
    kBufferLen,
    redBuffer_,
    &spo2,
    &validSpo2,
    &heartRate,
    &validHeartRate
  );

  bool plausible = (validHeartRate == 1) && (validSpo2 == 1) &&
                   (heartRate >= MAX30102_HR_MIN_BPM) && (heartRate <= MAX30102_HR_MAX_BPM) &&
                   (spo2 >= MAX30102_SPO2_MIN_PCT) && (spo2 <= MAX30102_SPO2_MAX_PCT);

  if (plausible) {
    data_.heartRateBpm = heartRate;
    data_.spo2Percent = spo2;
    data_.measurementValid = true;
    data_.status = SENSOR_CONNECTED;
    data_.signalQuality = "valid";
  } else {
    data_.heartRateBpm = 0;
    data_.spo2Percent = 0;
    data_.measurementValid = false;
    data_.status = SENSOR_POOR_SIGNAL;
    data_.signalQuality = "poor_signal";
  }
}
