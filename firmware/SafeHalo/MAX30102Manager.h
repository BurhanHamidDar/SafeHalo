#ifndef SAFEHALO_MAX30102_MANAGER_H
#define SAFEHALO_MAX30102_MANAGER_H

#include <Arduino.h>
#include <Wire.h>
#include <MAX30105.h>
#include "Config.h"
#include "SensorTypes.h"

class MAX30102Manager {
public:
  bool begin();
  void update(unsigned long nowMs);
  const MAX30102Data& data() const { return data_; }

private:
  MAX30105 sensor_;
  MAX30102Data data_;
  bool hardwarePresent_ = false;
  unsigned long lastPollMs_ = 0;
  unsigned long lastSampleMs_ = 0;

  static const uint8_t kBufferLen = 100;
  uint32_t irBuffer_[kBufferLen] = {0};
  uint32_t redBuffer_[kBufferLen] = {0};
  uint8_t sampleCount_ = 0;
  uint8_t newSamplesSinceCalc_ = 0;

  void resetBuffers();
  void evaluateSpo2AndHr();
};

#endif // SAFEHALO_MAX30102_MANAGER_H
