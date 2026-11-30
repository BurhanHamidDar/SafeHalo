# SafeHalo — System Architecture

**Prototype:** Intelligent Safety Helmet for Early Warning of Heat and Worksite Safety Risks  
**Controller:** NodeMCU 1.0 (`ESP-12E`, ESP8266 core `3.1.2`)

---

## 1. Block Diagram

```text
  [BMP280 / BME280] ──┐
  [MPU6050]         ──┼── I2C (SDA=D2/GPIO4, SCL=D1/GPIO5, 3.3V, 100kHz)
  [MAX30102 (opt.)] ──┘          │
                                 ▼
  [SOS Button (D6)] ───> [NodeMCU ESP8266] ──> [Passive Buzzer (D5, tone())]
                                 │         ──> [HW-478 RGB LED (D8/D0 + 100R)]
                                 │         ──> [D7 -> HW-517 MOSFETs (Phase 3, held OFF)]
                                 │
                   ┌─────────────┴──────────────┐
                   ▼                            ▼
     [Wi-Fi AP: SAFEHALO-UNIT01]    [Wi-Fi STA -> Firebase RTDB]
       http://192.168.4.1             /safehalo/unit01/{status,events,commands}
       (Works with 0 internet)                  │
                   │                            ▼
                   ▼                 [supervisor-app/index.html]
         [Local Phone Browser]         (Remote browser/phone)
```

---

## 2. Firmware Module Responsibilities (`firmware/SafeHalo/`)

| File | Responsibility |
|---|---|
| `SafeHalo.ino` | Non-blocking `millis()` coordinator, Serial commands (`t, f, z, e, a, j, c, s`), 1 s telemetry log |
| `Config.h` / `PinMap.h` | Centralized thresholds, intervals, and verified ESP8266 GPIO assignments |
| `SensorManager.h` | Shared I²C bus scan, failure isolation, human telemetry formatting |
| `BME280Manager.h` | Auto-detects `BME280` (`0x60`) or `BMP280` (`0x58`), plausibility checks, zero fake humidity |
| `MPU6050Manager.h` | Direct-register ±2 g / ±250 dps reads, ~1 s stationary gyro bias calibration, motion summary |
| `MAX30102Manager.*` | Optional `0x57` probe & `SparkFun MAX3010x` SpO₂/HR driver; `not_connected` when absent |
| `SOSManager.h` | 50 ms debounced press latch + 2 s hold local acknowledge |
| `AlertManager.h` | Priority state machine (`emergency > caution > device_issue > normal`) with hysteresis |
| `ActuatorManager.h` | Safe-OFF boot init, `tone()` buzzer patterns, `HW-478` RGB patterns, `D7` fan gate control |
| `EventLog.h` | 16-entry RAM circular event buffer (avoids flash wear) |
| `NetworkManager.h` | `WIFI_AP` / `WIFI_AP_STA` management, station/client tracking |
| `Api.h` | Shared JSON serializer (`/api/status`, `/api/events`, `/api/sos/acknowledge`) + `PROGMEM` UI |
| `FirebaseManager.h` | `BearSSL` TLS REST sync (`PUT` status/events, `GET` remote `sos_ack`) |

---

## 3. Resilience & Safety Principles

1. **Local-first operation:** Sensor sampling, SOS latch, buzzer alarm, and RGB alerts run locally in `loop()` regardless of phone or router connectivity.
2. **Offline dashboard fallback:** Even if internet/Firebase fails, `SAFEHALO-UNIT01` (`http://192.168.4.1`) remains active.
3. **Graceful optional/missing sensors:** Missing `MAX30102` stays `not_connected` without raising `device_issue`; `BMP280` (`0x58`) reports humidity as `null` / `Unavailable` instead of fabricating values.
4. **Safe startup:** `ActuatorManager::begin()` drives `D7` LOW, stops buzzer tone, and blanks LEDs before Wi-Fi or sensors initialize.
