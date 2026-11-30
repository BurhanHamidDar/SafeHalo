#ifndef SAFEHALO_EVENT_LOG_H
#define SAFEHALO_EVENT_LOG_H

#include <Arduino.h>

struct SafeHaloEvent {
  unsigned long uptimeSeconds = 0;
  char level[16] = "";
  char code[24] = "";
  char message[64] = "";
};

class EventLog {
public:
  static const uint8_t kCapacity = 16;

  void add(unsigned long nowMs, const char* level, const char* code, const char* message) {
    SafeHaloEvent& ev = events_[writeIdx_];
    ev.uptimeSeconds = nowMs / 1000UL;
    snprintf(ev.level, sizeof(ev.level), "%s", level ? level : "info");
    snprintf(ev.code, sizeof(ev.code), "%s", code ? code : "event");
    snprintf(ev.message, sizeof(ev.message), "%s", message ? message : "");

    writeIdx_ = (writeIdx_ + 1) % kCapacity;
    if (count_ < kCapacity) {
      count_++;
    }
    revision_++;

    Serial.print(F("[EVENT "));
    Serial.print(ev.uptimeSeconds);
    Serial.print(F("s] "));
    Serial.print(ev.level);
    Serial.print(F(" | "));
    Serial.print(ev.code);
    Serial.print(F(": "));
    Serial.println(ev.message);
  }

  uint8_t count() const { return count_; }
  uint32_t revision() const { return revision_; }

  // Index 0 = most recent event
  bool getRecent(uint8_t reverseIdx, SafeHaloEvent& out) const {
    if (reverseIdx >= count_) {
      return false;
    }
    int16_t idx = (int16_t)writeIdx_ - 1 - (int16_t)reverseIdx;
    while (idx < 0) idx += kCapacity;
    out = events_[idx];
    return true;
  }

private:
  SafeHaloEvent events_[kCapacity];
  uint8_t writeIdx_ = 0;
  uint8_t count_ = 0;
  uint32_t revision_ = 0;
};

#endif // SAFEHALO_EVENT_LOG_H
