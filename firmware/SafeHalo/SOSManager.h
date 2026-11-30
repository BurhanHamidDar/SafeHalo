#ifndef SAFEHALO_SOS_MANAGER_H
#define SAFEHALO_SOS_MANAGER_H

#include <Arduino.h>
#include "Config.h"
#include "PinMap.h"
#include "EventLog.h"

class SOSManager {
public:
  void begin() {
    pinMode(PIN_SOS_BUTTON, INPUT_PULLUP);
    bool rawPressed = (digitalRead(PIN_SOS_BUTTON) == LOW);
    stablePressed_ = rawPressed;
    lastRawPressed_ = rawPressed;
    lastDebounceMs_ = millis();
    sosActive_ = false;
    // If button is held down at power-on, require release before arming
    waitReleaseBeforeAction_ = rawPressed;
  }

  void update(unsigned long nowMs, EventLog& events) {
    bool rawPressed = (digitalRead(PIN_SOS_BUTTON) == LOW);
    if (rawPressed != lastRawPressed_) {
      lastRawPressed_ = rawPressed;
      lastDebounceMs_ = nowMs;
    }

    if ((nowMs - lastDebounceMs_) >= SOS_DEBOUNCE_MS) {
      if (rawPressed != stablePressed_) {
        stablePressed_ = rawPressed;

        if (stablePressed_) {
          pressStartMs_ = nowMs;
          if (!waitReleaseBeforeAction_) {
            if (!sosActive_) {
              sosActive_ = true;
              waitReleaseBeforeAction_ = true;
              events.add(nowMs, "emergency", "sos_triggered",
                         "Manual SOS button pressed");
            }
          }
        } else {
          waitReleaseBeforeAction_ = false;
        }
      } else if (stablePressed_ && sosActive_ && !waitReleaseBeforeAction_) {
        // Deliberate 2-second hold after release acknowledges & clears SOS locally
        if ((nowMs - pressStartMs_) >= SOS_ACK_HOLD_MS) {
          sosActive_ = false;
          waitReleaseBeforeAction_ = true;
          events.add(nowMs, "info", "sos_acknowledged",
                     "SOS cleared via 2s button hold");
        }
      }
    }
  }

  void triggerFromCommand(unsigned long nowMs, EventLog& events) {
    if (!sosActive_) {
      sosActive_ = true;
      events.add(nowMs, "emergency", "sos_triggered", "SOS triggered via serial test");
    }
  }

  bool acknowledge(unsigned long nowMs, EventLog& events, const char* source = "serial") {
    if (!sosActive_) {
      return false;
    }
    sosActive_ = false;
    if (stablePressed_) {
      waitReleaseBeforeAction_ = true;
    }
    char msg[64];
    snprintf(msg, sizeof(msg), "SOS acknowledged via %s", source ? source : "command");
    events.add(nowMs, "info", "sos_acknowledged", msg);
    return true;
  }

  bool isActive() const { return sosActive_; }
  bool isButtonPressed() const { return stablePressed_; }

private:
  bool stablePressed_ = false;
  bool lastRawPressed_ = false;
  bool sosActive_ = false;
  bool waitReleaseBeforeAction_ = false;
  unsigned long lastDebounceMs_ = 0;
  unsigned long pressStartMs_ = 0;
};

#endif // SAFEHALO_SOS_MANAGER_H
