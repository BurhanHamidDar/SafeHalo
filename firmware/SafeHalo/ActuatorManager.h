#ifndef SAFEHALO_ACTUATOR_MANAGER_H
#define SAFEHALO_ACTUATOR_MANAGER_H

#include <Arduino.h>
#include "Config.h"
#include "PinMap.h"
#include "AlertManager.h"
#include "EventLog.h"

class ActuatorManager {
public:
  void begin() {
    useToneMode_ = BUZZER_DEFAULT_USE_TONE;
    buzzerActiveLow_ = BUZZER_DEFAULT_ACTIVE_LOW;

    // Safe startup state: fans OFF, buzzer OFF, RGB LED OFF
    pinMode(PIN_FAN_CONTROL, OUTPUT);
    setFansRaw(false);

    pinMode(PIN_BUZZER, OUTPUT);
    noTone(PIN_BUZZER);
    digitalWrite(PIN_BUZZER, useToneMode_ ? LOW : (buzzerActiveLow_ ? HIGH : LOW));
    buzzerState_ = false;
    currentFreqHz_ = 0;

    pinMode(PIN_RGB_RED, OUTPUT);
    pinMode(PIN_RGB_GREEN, OUTPUT);
    setRgb(false, false);
  }

  void setFanBenchTest(bool on, unsigned long nowMs, EventLog& events, const char* source = "serial") {
    if (fanBenchTestOn_ == on) {
      return;
    }
    fanBenchTestOn_ = on;
    char msg[64];
    snprintf(msg, sizeof(msg), "Fan bench test %s via %s",
             on ? "ON" : "OFF", source ? source : "command");
    events.add(nowMs, "info", "fan_bench_test", msg);
  }

  void toggleFanBenchTest(unsigned long nowMs, EventLog& events, const char* source = "serial") {
    setFanBenchTest(!fanBenchTestOn_, nowMs, events, source);
  }

  void startSelfTest(unsigned long nowMs) {
    selfTestActive_ = true;
    selfTestStartMs_ = nowMs;
    Serial.println(F("[TEST] Running 2s local LED + buzzer self-test (Green -> Yellow -> Red + tone)"));
  }

  void toggleBuzzerPolarity() {
    if (useToneMode_) {
      useToneMode_ = false;
      buzzerActiveLow_ = true;
      Serial.println(F("[CFG] Buzzer mode: DC ACTIVE-LOW"));
    } else if (buzzerActiveLow_) {
      buzzerActiveLow_ = false;
      Serial.println(F("[CFG] Buzzer mode: DC ACTIVE-HIGH"));
    } else {
      useToneMode_ = true;
      Serial.println(F("[CFG] Buzzer mode: TONE (passive buzzer)"));
    }
    bool prev = buzzerState_;
    uint16_t freq = currentFreqHz_;
    buzzerState_ = !prev; // Force output refresh
    setBuzzerRaw(prev, freq);
  }

  void update(unsigned long nowMs, OverallAlertLevel level) {
    if (selfTestActive_) {
      updateSelfTest(nowMs);
      return;
    }

    // Fan control: OFF on boot/normal; ON only for bench test ('f') or sustained environmental caution
    bool wantFans = fanBenchTestOn_ || (level == ALERT_CAUTION);
    setFansRaw(wantFans);

    if (level != lastLevel_) {
      lastLevel_ = level;
      patternStartMs_ = nowMs;
    }

    unsigned long elapsed = nowMs - patternStartMs_;

    switch (level) {
      case ALERT_EMERGENCY: {
        // Fast red strobe + high-volume brutal rapid emergency yelp & resonant piezo klaxon
        bool ledPhase = ((elapsed % 250UL) < 125UL);
        unsigned long cycle = elapsed % 1500UL;
        uint16_t freq = 2200U;
        bool buzzOn = true;
        if (cycle < 750UL) {
          // Three fast, loud upward siren yelps in piezo peak band (1600 Hz -> 3600 Hz)
          unsigned long y = ((cycle % 250UL) / 25UL) * 25UL;
          freq = 1600U + (uint16_t)((2000UL * y) / 225UL);
        } else {
          // Loud harsh alternating klaxon pulses (2200 / 3300 Hz) with sharp staccato cut
          unsigned long k = cycle - 750UL;
          unsigned long slot = k % 150UL;
          buzzOn = (slot < 120UL);
          freq = (((k / 150UL) % 2UL) == 0UL) ? 2200U : 3300U;
        }
        setRgb(ledPhase, false);
        setBuzzerRaw(buzzOn, freq);
        ledStateStr_ = "red_emergency";
        break;
      }

      case ALERT_ANOMALY_CHECK: {
        // Stage 1 wake check: alternating red/yellow flash + urgent low ambulance hi-lo yelp
        bool redPhase = ((elapsed % 500UL) < 250UL);
        bool greenPhase = !redPhase;
        unsigned long sub = elapsed % 1000UL;
        bool buzzPhase = (sub < 160UL) || (sub >= 240UL && sub < 420UL);
        uint16_t freq = (sub < 200UL) ? 560U : 780U;
        setRgb(redPhase, greenPhase);
        setBuzzerRaw(buzzPhase, freq);
        ledStateStr_ = "anomaly_wake_check";
        break;
      }

      case ALERT_CAUTION: {
        // Yellow (Red + Green) pulse + warm low caution chime once every 5s
        bool ledPhase = ((elapsed % 1000UL) < 800UL);
        bool buzzPhase = ((elapsed % 5000UL) < 160UL);
        setRgb(ledPhase, ledPhase);
        setBuzzerRaw(buzzPhase, BUZZER_TONE_CAUTION_HZ);
        ledStateStr_ = "yellow_caution";
        break;
      }

      case ALERT_DEVICE_ISSUE: {
        // Slow yellow blink; brief double chirp only in first 1.2s of issue
        bool ledPhase = ((elapsed % 2000UL) < 500UL);
        bool buzzPhase = (elapsed < 150UL) || (elapsed >= 300UL && elapsed < 450UL);
        setRgb(ledPhase, ledPhase);
        setBuzzerRaw(buzzPhase, BUZZER_TONE_ISSUE_HZ);
        ledStateStr_ = "yellow_device_issue";
        break;
      }

      case ALERT_NORMAL:
      default: {
        // Solid green, buzzer OFF
        setRgb(false, true);
        setBuzzerRaw(false, 0);
        ledStateStr_ = "green_normal";
        break;
      }
    }
  }

  bool isBuzzerActive() const { return buzzerState_; }
  bool isBuzzerActiveLow() const { return buzzerActiveLow_; }
  bool isFanOn() const { return fanState_; }
  bool isFanBenchTestActive() const { return fanBenchTestOn_; }
  const char* ledState() const { return ledStateStr_; }

private:
  bool useToneMode_ = BUZZER_DEFAULT_USE_TONE;
  bool buzzerActiveLow_ = BUZZER_DEFAULT_ACTIVE_LOW;
  bool buzzerState_ = false;
  bool fanState_ = false;
  bool fanBenchTestOn_ = false;
  uint16_t currentFreqHz_ = 0;
  const char* ledStateStr_ = "off";
  OverallAlertLevel lastLevel_ = ALERT_NORMAL;
  unsigned long patternStartMs_ = 0;

  bool selfTestActive_ = false;
  unsigned long selfTestStartMs_ = 0;

  void setFansRaw(bool on) {
    fanState_ = on;
    digitalWrite(PIN_FAN_CONTROL, on ? HIGH : LOW);
  }

  void setBuzzerRaw(bool on, uint16_t freqHz) {
    if (on == buzzerState_ && (!on || freqHz == currentFreqHz_)) {
      return;
    }
    buzzerState_ = on;
    currentFreqHz_ = freqHz;

    if (useToneMode_) {
      if (on && freqHz > 0) {
        tone(PIN_BUZZER, freqHz);
      } else {
        noTone(PIN_BUZZER);
        digitalWrite(PIN_BUZZER, LOW);
      }
    } else {
      noTone(PIN_BUZZER);
      uint8_t level = (on != buzzerActiveLow_) ? HIGH : LOW;
      digitalWrite(PIN_BUZZER, level);
    }
  }

  void setRgb(bool redOn, bool greenOn) {
    digitalWrite(PIN_RGB_RED, (redOn == RGB_ACTIVE_HIGH) ? HIGH : LOW);
    digitalWrite(PIN_RGB_GREEN, (greenOn == RGB_ACTIVE_HIGH) ? HIGH : LOW);
  }

  void updateSelfTest(unsigned long nowMs) {
    unsigned long dt = nowMs - selfTestStartMs_;
    if (dt < 600UL) {
      setRgb(false, true); // Green
      setBuzzerRaw(false, 0);
      ledStateStr_ = "test_green";
    } else if (dt < 1200UL) {
      setRgb(true, true);  // Yellow
      setBuzzerRaw(true, BUZZER_TONE_ISSUE_HZ);
      ledStateStr_ = "test_yellow";
    } else if (dt < 1800UL) {
      setRgb(true, false); // Red + SOS tone
      setBuzzerRaw(true, BUZZER_TONE_SOS_HZ);
      ledStateStr_ = "test_red";
    } else {
      setBuzzerRaw(false, 0);
      selfTestActive_ = false;
      patternStartMs_ = nowMs;
    }
  }
};

#endif // SAFEHALO_ACTUATOR_MANAGER_H
