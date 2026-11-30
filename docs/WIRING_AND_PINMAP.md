# SafeHalo — Wiring & NodeMCU ESP-12E Pin Audit

**Target board:** NodeMCU 1.0 (ESP-12E Module) (`esp8266:esp8266:nodemcuv2`)  
**Rule (PRD Section 8.2 & 17.5):** Mark unverified module pinouts as `UNVERIFIED`. Do not wire or drive unverified pins by guesswork.

---

## 1. NodeMCU ESP-12E Pin Budget & Boot-Strapping Constraints

| NodeMCU Label | ESP8266 GPIO | Boot / Special Constraints | Planned SafeHalo Role | Status |
|---|---:|---|---|---|
| `D1` | GPIO5 | Safe general-purpose I/O; no boot strapping | **I²C SCL** (BME280, MPU6050, optional MAX30102) | `VERIFIED` (used in baseline) |
| `D2` | GPIO4 | Safe general-purpose I/O; no boot strapping | **I²C SDA** (BME280, MPU6050, optional MAX30102) | `VERIFIED` (used in baseline) |
| `D5` | GPIO14 | Safe general-purpose I/O; SPI SCLK if SPI unused | **Active buzzer (`I/O`)** | `ASSIGNED` (confirm active-HIGH vs LOW) |
| `D6` | GPIO12 | Safe general-purpose I/O; SPI MISO if SPI unused | **SOS push button** (`INPUT_PULLUP` to `GND`) | `ASSIGNED` (confirm PBS-11B NO contacts) |
| `D7` | GPIO13 | Safe general-purpose I/O; SPI MOSI if SPI unused | **Phase 3 Fan MOSFET trigger (`HW-517 TRIG/PWM`)** | `ASSIGNED` (test 1 fan on 5 V bench supply first) |
| `D0` | GPIO16 | No `INPUT_PULLUP`; pulses HIGH briefly (~100 ms) at boot | **RGB LED `G` (Green)** (via 100 Ω if no PCB resistors) | `ASSIGNED` (boot pulse harmless on Green LED) |
| `D3` | GPIO0 | **BOOT-SENSITIVE:** Must be HIGH at boot (LOW enters flash mode) | Avoid (only spare if Blue LED verified >2.5 V at boot) | Reserved / avoid |
| `D4` | GPIO2 | **BOOT-SENSITIVE:** Must be HIGH at boot; UART1 TX + onboard blue LED | Avoid (boot TX glitches) | Reserved / avoid |
| `D8` | GPIO15 | **BOOT-SENSITIVE:** Must be LOW at boot (has 10 kΩ pull-down) | **RGB LED `R` (Red)** (common-cathode `-` to `GND` keeps `D8` LOW at boot) | `ASSIGNED` (boot-LOW safe with cathode at `GND`) |
| `TX` (`D10`) | GPIO1 | Serial TX (used by USB-Serial debug/upload) | Keep free for Serial diagnostics (115200 baud) | Reserved (Serial) |
| `RX` (`D9`) | GPIO3 | Serial RX (used by USB-Serial debug/upload) | Keep free for Serial diagnostics / upload | Reserved (Serial) |
| `A0` | ADC0 | Analog input (0–1.0 V bare ESP8266, 0–3.3 V via NodeMCU divider) | Unused (`Not monitored` battery unless verified divider built) | Unused |

---

## 2. Subsystem Pin & Module Audit Table

| Subsystem | Module / Part | Signal / Pins | NodeMCU Assignment | Verification Status | Notes & Safety Checks Required |
|---|---|---|---|---|---|
| **I²C Bus** | Shared rail | `SDA` -> `D2` (GPIO4), `SCL` -> `D1` (GPIO5), `VCC` -> `3V3`, `GND` -> `GND` | `D2` / `D1` | `VERIFIED` | Baseline BME280 + MPU6050 work at 100 kHz (`Wire.begin(D2, D1)`). |
| **BME280 / BMP280** | Breakout (qty 2 purchased; 1 connected) | I²C `0x76` or `0x77`, 3.3 V | Shared I²C (`D2`/`D1`) | `VERIFIED` (as **BMP280** `0x58`) | Connected board at `0x76` returned `chipID=0x58` (BMP280: temp + pressure only, no humidity). Check 2nd board to see if it is a true BME280 (`0x60`). |
| **MPU6050** | GY-521 / breakout | I²C `0x68` or `0x69`, 3.3 V | Shared I²C (`D2`/`D1`) | `VERIFIED` | Baseline detected at `0x68` or `0x69`; ±2 g, ±250 deg/s. |
| **MAX30102** | Breakout (optional) | I²C `0x57` (expected), `VCC`, `GND`, `SDA`, `SCL`, (`INT` optional) | Shared I²C (`D2`/`D1`) | `BLOCKED / OPTIONAL` | Hardware not working/connected yet. Confirm breakout Vcc/I²C pull-up voltage (1.8 V vs 3.3 V board regs) before reconnecting. |
| **SOS Button** | Red 2-pin momentary (PBS-11B, no-lock) | 2 pins (SPST normally open) | `D6` (GPIO12) <-> `GND` (`INPUT_PULLUP`) | `ASSIGNED` (verify NO press on bench) | Debounce 50 ms; short press latches SOS, 2 s hold acknowledges/clears. |
| **Buzzer** | 3-pin **passive** buzzer PCB (`GND`, `I/O`, `VCC`) | `GND`->`GND`, `VCC`->`3V3`, `I/O`->`D5` | `D5` (GPIO14) | `VERIFIED` (tone test pending) | DC drive produced "tik-tik" clicks, confirming passive buzzer requiring `tone()` (consistent with `sketch_nov27a` `5000 Hz`). Firmware uses `tone(D5, ...)` / `noTone(D5)`. |
| **RGB LED** | `HW-478` 4-pin SMD RGB (`B`, `R`, `G`, `-`), common cathode, **no onboard resistors** | `-`->`GND`, `R`->`100 Ω`->`D8`, `G`->`100 Ω`->`D0` (`B` unconnected to keep `D7` free for Phase 3 fans) | `D8` (`R`), `D0` (`G`) | `VERIFIED` (photo inspected) | Photo confirmed `HW-478` (`B, R, G, -`) has **no** onboard SMD resistors. **Mandatory:** use `100 Ω` series resistors on `R` and `G` to protect ESP8266 GPIOs. `R`+`G` provides Green, Yellow/Amber, and Red. |
| **Fan 1 & Fan 2 (Parallel)** | `2 × PENGDALANTU DC 5V` blowers + `1 × HW-517 V0.0.1` (`138N03D` dual MOSFET) | `TRIG/PWM`->`D7`, `GND`->`GND`, `VIN+`->`MT3608 VOUT+`, `VIN-`->`MT3608 VOUT-`, `OUT+`->Both Fan Red, `OUT-`->Both Fan Black | `D7` (GPIO13) | `ASSIGNED` (test 1 fan then 2 fans via `'f'`) | Both small 5 V blowers share one `HW-517` (2nd `HW-517` kept as spare). Test on `MT3608` (`5.09 V`) with NodeMCU on USB first, before connecting `MT3608 VOUT+` to NodeMCU `VIN`. |

---

## 3. Immediate GPIO Budget Note for Phase 2 & 3

Safe non-boot-sensitive pins remaining after I²C (`D1`, `D2`) and Serial (`TX`, `RX`) are only **3 pins** (`D5`/GPIO14, `D6`/GPIO12, `D7`/GPIO13), plus `D0`/GPIO16 (boot pulse HIGH, no `INPUT_PULLUP`) and `D3`/`D4`/`D8` (boot-strapping constraints!).
- **Action needed from user before Phase 2:** Inspect the **RGB LED module** and **buzzer module** markings (photo or exact pin labels) so we know whether the RGB module needs 3 GPIOs (common-cathode/anode) or 1 GPIO (addressable) or needs a shared/reduced indicator strategy alongside the 2 fans.
