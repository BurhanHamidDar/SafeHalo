# SafeHalo — Power Safety Checklist (PRD Section 8.3)

**Status:** `BLOCKED ON MULTIMETER — DO NOT CONNECT MT3608 OR BATTERY UNTIL MEASURED`  
**Current test power:** USB 5 V to NodeMCU ESP8266 only (sensors on NodeMCU 3V3 rail).  
**Equipment note (2026-11-29):** User has a soldering iron, **no multimeter currently available**. Battery polarity and `MT3608` `5.00 V` adjustment must wait until a multimeter is available (e.g., school lab).

## Observed Hardware (from user inspection photos, 2026-11-29)

1. **MOSFET Trigger Boards (×2):** `HW-517 V0.0.1` — dual `138N03D` N-channel MOSFETs, low-side switch (`VIN-`/`GND` common, `OUT+` tied to `VIN+`, `OUT-` switched). `J1` control pads (`TRIG/PWM`, `GND`) currently have **no header pins soldered**.
2. **Li-ion Charger (`TP4056`):** `B-68` **protected variant** (`TC4056A` + `DW01A` protection IC + `8205A` dual MOSFET) with separate `B+`, `B-`, `OUT+`, `OUT-` pads.
3. **Boost Converter (`MT3608`):** `ICSA004A` / `Y7412` (`VIN+`, `VIN-`, `VOUT+`, `VOUT-`) with `BAOTER 3296` multi-turn trimmer. Output voltage is **unknown** until measured and adjusted to `5.00 V` with a multimeter.
4. **Blowers (×2):** `PENGDALANTU Brushless Fan DC 5V` (2-pin Red `+`, Black `-`; current rating not printed on label — must be measured).
5. **18650 Cell (`AST/TIF/10/0459/08`):** Inspected from photo — `3.7 V 2600 mAh` Li-ion cell, clean wrap/yellow end-caps, pre-wired Red/Black leads with 2-pin JST connector. *Polarity & open-circuit voltage still need multimeter verification.*

---

## Pre-Battery & Pre-Fan Verification Checklist

- [x] **1. Battery cell inspection:** Inspected 18650 photo (`3.7 V 2600 mAh`, `AST/TIF/10/0459/08`); wrap intact, no visible damage/swelling.
- [x] **2. TP4056 board inspection:** Confirmed `B-68` protected variant (`DW01A` + `8205A`) with separate `B+`, `B-`, `OUT+`, `OUT-` pads.
- [x] **3. Battery lead polarity check:** Verified `+3.x V` with Red = `+`, Black = `-` on `TP4056 B+/B-` (using insulated removable jumper plug).
- [ ] **4. Soldering & mechanical prep:** `TP4056` + rocker switch + `MT3608` soldered; still solder `HW-517` `J1` (`TRIG/PWM`, `GND`) pins/wires before fan test.
- [x] **5. MT3608 voltage adjustment (CRITICAL):** Measured `MT3608 VOUT` at **`5.09 V`** (safe 5 V range) with no load attached.
- [x] **6. Fan current & MOSFET 3.3 V test (1 fan first):** Tested 1 `PENGDALANTU DC 5V` fan via `HW-517` on `D7` (`3.3 V` logic) from `MT3608` (`5.09 V`) while NodeMCU was USB-powered; started and stopped cleanly with `'f'`.
- [ ] **7. Dual fan + MT3608 load test:** Test both fans + `MT3608` under 5 V load; confirm `VOUT` stays near `5.0 V` without sagging/overheating or resetting ESP8266.
- [x] **8. Common ground topology:** Verified `HW-517` shares `GND` between `TRIG/PWM GND` and `VIN-` (low-side switch). Keep NodeMCU `GND`, `MT3608` `VOUT-`, and `HW-517` `GND`/`VIN-` tied together.
- [ ] **9. NodeMCU 5 V input path:** Feed regulated `5.00 V` from `MT3608` `VOUT+` ONLY to NodeMCU `VIN` / `5V` (NEVER `3V3`), and **unplug USB** before connecting external `5 V` to `VIN`.
- [ ] **10. No simultaneous charge + load:** Turn main SPST rocker switch OFF (isolating `TP4056 OUT+` from `MT3608 VIN+`) whenever charging via `TP4056` USB.
- [ ] **11. Final insulation & retention:** Cover bare solder pads (`TP4056`, `MT3608`, `HW-517` bottoms) with heat-shrink/insulation before mounting.
