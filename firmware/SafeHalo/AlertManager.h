#ifndef SAFEHALO_ALERT_MANAGER_H
#define SAFEHALO_ALERT_MANAGER_H

#include <Arduino.h>
#include <math.h>
#include "Config.h"
#include "SensorTypes.h"
#include "EventLog.h"

enum OverallAlertLevel {
  ALERT_NORMAL = 0,
  ALERT_CAUTION,
  ALERT_DEVICE_ISSUE,
  ALERT_ANOMALY_CHECK, // Stage 1: local buzzer check-in; wearer can wake/move to cancel
  ALERT_EMERGENCY      // Stage 2: Manual SOS OR uncancelled possible-fall anomaly
};

enum FallAnomalyState {
  FALL_IDLE = 0,
  FALL_POST_IMPACT_STILL_WAIT,
  FALL_WAKE_CHECK,
  FALL_ESCALATED
};

inline const char* alertLevelToString(OverallAlertLevel level) {
  switch (level) {
    case ALERT_NORMAL:        return "normal";
    case ALERT_CAUTION:       return "caution";
    case ALERT_DEVICE_ISSUE:  return "device_issue";
    case ALERT_ANOMALY_CHECK: return "anomaly_check";
    case ALERT_EMERGENCY:     return "emergency";
    default:                  return "unknown";
  }
}

inline const char* fallStateToString(FallAnomalyState st) {
  switch (st) {
    case FALL_IDLE:                   return "idle";
    case FALL_POST_IMPACT_STILL_WAIT: return "confirming_stillness";
    case FALL_WAKE_CHECK:             return "local_wake_check";
    case FALL_ESCALATED:              return "possible_fall_escalated";
    default:                          return "unknown";
  }
}

class AlertManager {
public:
  void begin() {
    overallLevel_ = ALERT_NORMAL;
    cautionTempC_ = DEMO_CAUTION_TEMP_C;
    envCautionActive_ = false;
    deviceIssueActive_ = false;
    cautionPendingSinceMs_ = 0;
    tempSampleIdx_ = 0;
    tempSampleCount_ = 0;
    lastEnvSampleTimestamp_ = 0;

    fallState_ = FALL_IDLE;
    hasGravityBaseline_ = false;
    cooldownUntilMs_ = 0;
  }

  bool setCautionTempC(float tempC, unsigned long nowMs, EventLog& events, const char* source = "dashboard") {
    if (!isfinite(tempC) || tempC < DEMO_CAUTION_TEMP_MIN_C || tempC > DEMO_CAUTION_TEMP_MAX_C) {
      return false;
    }
    if (fabsf(tempC - cautionTempC_) < 0.05f) {
      return true;
    }
    cautionTempC_ = tempC;
    char msg[64];
    snprintf(msg, sizeof(msg), "Fan/caution threshold set to %.1f C via %s",
             cautionTempC_, source ? source : "config");
    events.add(nowMs, "info", "threshold_updated", msg);
    return true;
  }

  bool acknowledgeFall(unsigned long nowMs, EventLog& events, const char* source = "dashboard") {
    if (fallState_ != FALL_ESCALATED && fallState_ != FALL_WAKE_CHECK) {
      return false;
    }
    fallState_ = FALL_IDLE;
    cooldownUntilMs_ = nowMs + FALL_COOLDOWN_MS;
    char msg[64];
    snprintf(msg, sizeof(msg), "Movement anomaly cleared via %s", source ? source : "command");
    events.add(nowMs, "info", "fall_acknowledged", msg);
    return true;
  }

  void update(unsigned long nowMs,
              const BME280Data& env,
              const MPU6050Data& mpu,
              bool sosActive,
              EventLog& events) {
    updateEnvCaution(nowMs, env, events);
    updateFallHeuristic(nowMs, mpu, events);

    bool envBad = (env.status == SENSOR_NOT_CONNECTED ||
                   env.status == SENSOR_READ_ERROR ||
                   env.status == SENSOR_DATA_INVALID);
    bool mpuBad = (mpu.status == SENSOR_NOT_CONNECTED ||
                   mpu.status == SENSOR_READ_ERROR ||
                   mpu.status == SENSOR_DATA_INVALID);
    bool issueNow = envBad || mpuBad;

    if (issueNow != deviceIssueActive_) {
      deviceIssueActive_ = issueNow;
      if (deviceIssueActive_) {
        events.add(nowMs, "device_issue", "sensor_unavailable",
                   envBad && mpuBad ? "Environmental and MPU6050 sensors unavailable"
                   : (envBad ? "Environmental sensor unavailable" : "MPU6050 sensor unavailable"));
      } else {
        events.add(nowMs, "info", "sensors_recovered", "Required sensors operating normally");
      }
    }

    // Priority: Manual SOS / Escalated Fall > Local Fall Wake Check > Env Caution > Device Issue > Normal
    OverallAlertLevel nextLevel = ALERT_NORMAL;
    if (sosActive || fallState_ == FALL_ESCALATED) {
      nextLevel = ALERT_EMERGENCY;
    } else if (fallState_ == FALL_WAKE_CHECK) {
      nextLevel = ALERT_ANOMALY_CHECK;
    } else if (envCautionActive_) {
      nextLevel = ALERT_CAUTION;
    } else if (deviceIssueActive_) {
      nextLevel = ALERT_DEVICE_ISSUE;
    }

    overallLevel_ = nextLevel;
  }

  OverallAlertLevel level() const { return overallLevel_; }
  FallAnomalyState fallState() const { return fallState_; }
  bool isPossibleFallEscalated() const { return fallState_ == FALL_ESCALATED; }
  bool isFallWakeCheckActive() const { return fallState_ == FALL_WAKE_CHECK; }
  bool isEnvCautionActive() const { return envCautionActive_; }
  bool isDeviceIssueActive() const { return deviceIssueActive_; }
  float cautionTempC() const { return cautionTempC_; }
  float avgTempC() const { return avgTempC_; }

private:
  OverallAlertLevel overallLevel_ = ALERT_NORMAL;
  float cautionTempC_ = DEMO_CAUTION_TEMP_C;
  bool envCautionActive_ = false;
  bool deviceIssueActive_ = false;
  unsigned long cautionPendingSinceMs_ = 0;

  static const uint8_t kTempWindow = 4;
  float tempWindow_[kTempWindow] = {0.0f};
  uint8_t tempSampleIdx_ = 0;
  uint8_t tempSampleCount_ = 0;
  float avgTempC_ = NAN;
  unsigned long lastEnvSampleTimestamp_ = 0;

  // Fall / movement anomaly state
  FallAnomalyState fallState_ = FALL_IDLE;
  bool hasGravityBaseline_ = false;
  float baseAx_ = 0.0f, baseAy_ = 0.0f, baseAz_ = 1.0f;
  float preAx_ = 0.0f, preAy_ = 0.0f, preAz_ = 1.0f;
  unsigned long impactMs_ = 0;
  unsigned long stillStartMs_ = 0;
  unsigned long briefMoveSinceMs_ = 0;
  unsigned long wakeCheckStartMs_ = 0;
  unsigned long moveResumeStartMs_ = 0;
  unsigned long cooldownUntilMs_ = 0;

  void updateEnvCaution(unsigned long nowMs, const BME280Data& env, EventLog& events) {
    if (!env.valid) {
      cautionPendingSinceMs_ = 0;
      return;
    }

    if (env.lastUpdateMs != lastEnvSampleTimestamp_) {
      lastEnvSampleTimestamp_ = env.lastUpdateMs;
      tempWindow_[tempSampleIdx_] = env.temperatureC;
      tempSampleIdx_ = (tempSampleIdx_ + 1) % kTempWindow;
      if (tempSampleCount_ < kTempWindow) {
        tempSampleCount_++;
      }

      float sum = 0.0f;
      for (uint8_t i = 0; i < tempSampleCount_; i++) {
        sum += tempWindow_[i];
      }
      avgTempC_ = sum / (float)tempSampleCount_;
    }

    bool aboveHighTemp  = isfinite(avgTempC_) && (avgTempC_ >= cautionTempC_);
    bool aboveHighHum   = env.humidityValid && (env.humidityPercent >= DEMO_CAUTION_HUMIDITY_PCT);
    bool belowClearTemp = !isfinite(avgTempC_) || (avgTempC_ <= (cautionTempC_ - DEMO_CAUTION_TEMP_HYST_C));
    bool belowClearHum  = !env.humidityValid || (env.humidityPercent <= (DEMO_CAUTION_HUMIDITY_PCT - DEMO_CAUTION_HUMIDITY_HYST));

    if (!envCautionActive_) {
      if (aboveHighTemp || aboveHighHum) {
        if (cautionPendingSinceMs_ == 0) {
          cautionPendingSinceMs_ = nowMs;
        } else if ((nowMs - cautionPendingSinceMs_) >= DEMO_CAUTION_PERSIST_MS) {
          envCautionActive_ = true;
          cautionPendingSinceMs_ = 0;
          events.add(nowMs, "caution", "env_caution",
                     "Prototype environmental threshold exceeded; fans ON");
        }
      } else {
        cautionPendingSinceMs_ = 0;
      }
    } else {
      if (belowClearTemp && belowClearHum) {
        envCautionActive_ = false;
        events.add(nowMs, "info", "env_cleared",
                   "Environmental readings returned below caution band; fans OFF");
      }
    }
  }

  void updateFallHeuristic(unsigned long nowMs, const MPU6050Data& mpu, EventLog& events) {
    if (!mpu.valid) {
      return;
    }

    bool isStationary = (strcmp(mpu.motionState, "stationary") == 0);
    float maxGyro = max(fabsf(mpu.gyroXdps), max(fabsf(mpu.gyroYdps), fabsf(mpu.gyroZdps)));

    switch (fallState_) {
      case FALL_IDLE: {
        if (nowMs < cooldownUntilMs_) {
          return;
        }
        // Track gentle stationary baseline posture before any sudden impact
        if (isStationary) {
          if (!hasGravityBaseline_) {
            baseAx_ = mpu.accelXg;
            baseAy_ = mpu.accelYg;
            baseAz_ = mpu.accelZg;
            hasGravityBaseline_ = true;
          } else {
            baseAx_ = 0.85f * baseAx_ + 0.15f * mpu.accelXg;
            baseAy_ = 0.85f * baseAy_ + 0.15f * mpu.accelYg;
            baseAz_ = 0.85f * baseAz_ + 0.15f * mpu.accelZg;
          }
        }

        bool spikeOrDip = (mpu.accelMagnitudeG >= FALL_IMPACT_HIGH_G) ||
                          (mpu.accelMagnitudeG <= FALL_FREEFALL_LOW_G);
        bool violentSpin = (maxGyro >= FALL_IMPACT_GYRO_DPS) &&
                           (fabsf(mpu.accelMagnitudeG - 1.0f) >= FALL_IMPACT_ACCEL_DELTA_G);

        if (spikeOrDip || violentSpin) {
          preAx_ = hasGravityBaseline_ ? baseAx_ : mpu.accelXg;
          preAy_ = hasGravityBaseline_ ? baseAy_ : mpu.accelYg;
          preAz_ = hasGravityBaseline_ ? baseAz_ : mpu.accelZg;
          impactMs_ = nowMs;
          stillStartMs_ = 0;
          briefMoveSinceMs_ = 0;
          fallState_ = FALL_POST_IMPACT_STILL_WAIT;
          Serial.print(F("[FALL] Sudden motion detected (|a|="));
          Serial.print(mpu.accelMagnitudeG, 2);
          Serial.print(F("g, gyro="));
          Serial.print(maxGyro, 0);
          Serial.println(F("dps) - waiting 2s tilted stillness"));
        }
        break;
      }

      case FALL_POST_IMPACT_STILL_WAIT: {
        // Give up to 7s after sudden movement for motion to settle into stillness
        if ((nowMs - impactMs_) > 7000UL) {
          fallState_ = FALL_IDLE;
          Serial.println(F("[FALL] Motion did not settle into stillness; reset"));
          break;
        }
        // Short settle after spike before evaluating stillness + tilt
        if ((nowMs - impactMs_) < FALL_SETTLE_MS) {
          break;
        }

        if (isStationary) {
          briefMoveSinceMs_ = 0;
          if (stillStartMs_ == 0) {
            stillStartMs_ = nowMs;
          } else if ((nowMs - stillStartMs_) >= FALL_STILL_CONFIRM_MS) {
            // Confirm posture tilted >= ~30 deg from pre-impact baseline
            float preMag = sqrtf(preAx_ * preAx_ + preAy_ * preAy_ + preAz_ * preAz_);
            float curMag = mpu.accelMagnitudeG;
            float cosAngle = 1.0f;
            if (preMag > 0.2f && curMag > 0.2f) {
              cosAngle = (preAx_ * mpu.accelXg + preAy_ * mpu.accelYg + preAz_ * mpu.accelZg) / (preMag * curMag);
            }
            if (cosAngle <= FALL_MIN_TILT_COS) {
              fallState_ = FALL_WAKE_CHECK;
              wakeCheckStartMs_ = nowMs;
              moveResumeStartMs_ = 0;
              events.add(nowMs, "caution", "movement_anomaly_check",
                         "Sudden movement + stillness detected; local buzzer check active");
            } else {
              // No posture change -> treat as ordinary jolt, reset cleanly
              fallState_ = FALL_IDLE;
              Serial.println(F("[FALL] Settled without >=30 deg tilt; ignored"));
            }
          }
        } else {
          // Ignore tiny breathing/muscle twitches under FALL_STILL_GLITCH_MS
          if (briefMoveSinceMs_ == 0) {
            briefMoveSinceMs_ = nowMs;
          } else if ((nowMs - briefMoveSinceMs_) > FALL_STILL_GLITCH_MS) {
            stillStartMs_ = 0;
          }
        }
        break;
      }

      case FALL_WAKE_CHECK: {
        // Wearer wakes/moves steadily for 1.2s -> cancel locally without escalating
        if (!isStationary) {
          if (moveResumeStartMs_ == 0) {
            moveResumeStartMs_ = nowMs;
          } else if ((nowMs - moveResumeStartMs_) >= FALL_WAKE_MOVE_CANCEL_MS) {
            fallState_ = FALL_IDLE;
            cooldownUntilMs_ = nowMs + 4000UL;
            events.add(nowMs, "info", "movement_resumed",
                       "Wearer movement resumed; local anomaly check cleared");
            break;
          }
        } else {
          moveResumeStartMs_ = 0;
        }

        // Still no movement after wake window -> immediate buzzer + supervisor emergency alert
        if ((nowMs - wakeCheckStartMs_) >= FALL_WAKE_CHECK_MS) {
          fallState_ = FALL_ESCALATED;
          events.add(nowMs, "emergency", "possible_fall_alert",
                     "Possible fall / movement anomaly (no response) - verify with worker");
        }
        break;
      }

      case FALL_ESCALATED:
      default:
        // Latched until supervisor or wearer acknowledges
        break;
    }
  }
};

#endif // SAFEHALO_ALERT_MANAGER_H
