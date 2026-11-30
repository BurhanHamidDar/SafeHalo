# SafeHalo — Hardware Inventory & Observed Verification Status

| Component | Qty | Observed Model / Marking | Role in SafeHalo | Current Status |
|---|---:|---|---|---|
| NodeMCU ESP8266 | 2 | NodeMCU 1.0 (`ESP-12E`, CH340 USB-Serial) | Main controller (1 active, 1 spare) | `VERIFIED` (running `COM4`) |
| Environmental Breakout | 2 | Connected unit at `0x76` has `chipID=0x58` (**BMP280**) | Ambient temperature & pressure (humidity unavailable on `0x58`) | `VERIFIED` (as BMP280; 2nd board unchecked) |
| MPU6050 Breakout | 1 | Detected at `0x68` | 3-axis acceleration (±2 g) & gyroscope (±250 dps) | `VERIFIED` |
| MAX30102 Module | 1 | Optional optical HR / SpO₂ breakout (`0x57`) | Pulse rate & SpO₂ estimate (optional) | `BLOCKED` (hardware not connected/working) |
| Push Button (Red) | 1 | `PBS-11B` 2-pin momentary (NO) | Manual SOS trigger (`D6` to `GND`) | `VERIFIED` |
| Buzzer Module | 1 | 3-pin **passive** buzzer PCB (`GND`, `I/O`, `VCC`) | Audible warning via `tone(D5, ...)` | `VERIFIED` |
| RGB LED Module | 1 | `HW-478` (`B`, `R`, `G`, `-` common cathode, **no PCB resistors**) | Visual status (`R`→`100 Ω`→`D8`, `G`→`100 Ω`→`D0`) | `VERIFIED` |
| Resistors | Pack | `100 Ω` through-hole | Series current-limiting on `HW-478` `R` & `G` | `VERIFIED` |
| MOSFET Driver Modules | 2 | `HW-517 V0.0.1` (`138N03D` dual N-MOSFET, `J1` unsoldered) | Fan switching (`D7` low-side gate) | `PENDING` (soldering & 5 V bench test) |
| 5 V Blowers | 2 | `PENGDALANTU Brushless Fan DC 5V` (Red `+`, Black `-`) | Supplementary airflow | `PENDING` (current & 5 V test) |
| Li-ion Cell | 1 | `3.7 V 2600 mAh` (`AST/TIF/10/0459/08`, JST plug) | Portable power source | `BLOCKED` (multimeter check needed) |
| TP4056 Charger | 1 | `B-68` protected (`TC4056A` + `DW01A` + `8205A`, `B+/B-/OUT+/OUT-`) | Single-cell USB charging & protection | `BLOCKED` (multimeter check needed) |
| MT3608 Boost Converter | 1 | `ICSA004A` / `Y7412` (`BAOTER 3296` trimmer) | Step-up to regulated `5.00 V` | `BLOCKED` (`VOUT` must be set to `5.00 V` with multimeter) |
| Rocker Switch, Wires, Breadboard | - | 2-pin mini SPST switch + jumpers | Main power switch & bench wiring | Available |
