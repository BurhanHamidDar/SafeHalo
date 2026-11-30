# SafeHalo — Intelligent Safety Helmet Prototype

**Project:** SafeHalo — An Intelligent Safety Helmet for Early Warning of Heat and Worksite Safety Risks  
**Team:** Burhan Hamid & Hazik Hameed — Ayesha Ali Academy (AAA), Kanipora, Kulgam, Jammu & Kashmir  
**Theme:** Science and Innovation for Sustainability (Sub-theme: Health and Well-being)  
**Target Submission:** 2 December 2026  
**Source of Truth:** [SAFEHALO_MASTER_PRD.md](SAFEHALO_MASTER_PRD.md)

> **Safety Notice:** SafeHalo is an educational early-warning prototype. It is **not** certified PPE and **not** a medical device. It cannot diagnose heatstroke, measure core body temperature, guarantee fall detection, or replace rest, shade, hydration, first aid, or medical care.

---

## Current Project Status (as of 2026-11-29)

| Subsystem | Status | Notes |
|---|---|---|
| Baseline BME280 + MPU6050 sketch | `VERIFIED` (archived) | Preserved unmodified in `docs/baseline/sketch_nov29a_integrated_bme280_mpu6050.ino` |
| Phase 0/1/2/4/Cloud Firmware (`firmware/SafeHalo`) | `VERIFIED` core + `PASS` Firebase compile | Sensors + SOS + Buzzer + RGB + Local AP (`192.168.4.1`) + Optional Firebase RTDB REST sync (`v0.4.0-firebase`) |
| Environmental Sensor (at `0x76`) | `VERIFIED` as **BMP280** (`0x58`) | Live readings observed (`T=10.82 C`, `P=823.57 hPa`); humidity honestly `unavailable(BMP280)`. Check 2nd module if a true BME280 (`0x60`) is desired |
| MPU6050 (Accel / Gyro) | `VERIFIED` | Detected at `0x68`, gyro bias calibrated (`cal=yes`), live accel (~1.07–1.08 g) & motion verified on `COM4` |
| MAX30102 (Optional Pulse / SpO₂) | `BLOCKED` (hardware unavailable) | Software driver compiled in; gracefully reports `not_connected` when absent |
| SOS Button / Passive Buzzer / HW-478 RGB LED | `VERIFIED` | Idle Green + silent; SOS press latches Red strobe + audible tone; 2 s hold returns to Normal Green |
| 2 × 5 V Fans / MOSFET Drivers / Li-ion Power | `BLOCKED` (multimeter needed) | Photos audited (`HW-517 V0.0.1`, `TP4056 B-68`, `MT3608`, `3.7 V 2600 mAh` cell); battery/MT3608 held until multimeter check |
| Local Wi-Fi AP & Mobile Dashboard | `VERIFIED` | `SAFEHALO-UNIT01` AP (`http://192.168.4.1`) + live `/api/status`, `/api/events`, `/api/sos/acknowledge` verified |
| Firebase RTDB Cloud Sync & Supervisor App | `VERIFIED` | `BearSSL` HTTPS REST sync (`status`, `events`, remote `sos_ack`) + [supervisor-app](supervisor-app/index.html) verified |

---

## Recorded Toolchain & Library Versions

Verified on Windows 11 development PC via `arduino-cli` (`C:\Users\Burhan\AppData\Local\Programs\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe`):

- **Board Package:** `esp8266:esp8266` **3.1.2**
- **Board FQBN:** `esp8266:esp8266:nodemcuv2` (*NodeMCU 1.0 (ESP-12E Module)*)
- **Serial Monitor Baud:** `115200`
- **Installed User Libraries:**
  - `Adafruit BME280 Library` — **2.3.0**
  - `Adafruit BusIO` — **1.17.4**
  - `Adafruit Unified Sensor` — **1.1.15**
  - `SparkFun MAX3010x Pulse and Proximity Sensor Library` — **1.1.2**
  - `Adafruit BMP280 Library` — **3.0.0** *(used for `chipID=0x58` BMP280 fallback)*
- **Core Libraries Used:** `Wire` (from `esp8266:esp8266` 3.1.2)

---

## Repository Structure

```text
SafeHalo/
├── README.md
├── SAFEHALO_MASTER_PRD.md
├── docs/
│   ├── baseline/                   # Unmodified backup of prior working sketches
│   ├── WIRING_AND_PINMAP.md        # GPIO budget, verified I2C pins, unverified modules
│   ├── POWER_SAFETY_CHECKLIST.md   # Mandatory checks before battery/fan connection
│   └── TEST_LOG.md                 # Observed hardware and build test results
└── firmware/
    └── SafeHalo/                   # Modular ESP8266 firmware (currently Phase 1)
```

---

## Compile & Upload Instructions

Compile with Arduino IDE (**NodeMCU 1.0 (ESP-12E Module)**) or via `arduino-cli`:

```powershell
& "C:\Users\Burhan\AppData\Local\Programs\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe" compile `
  --fqbn esp8266:esp8266:nodemcuv2 `
  --config-file "C:\Users\Burhan\.arduinoIDE\arduino-cli.yaml" `
  "c:\Users\Burhan\Documents\SafeHalo\firmware\SafeHalo"
```
