# SafeHalo — 3-Day Execution Checklist (Nov 30 – Dec 2, 2026)

## What Is Already Finished & Working
- **Firmware (`firmware/SafeHalo`):** `BMP280` (`0x76`), `MPU6050` (`0x68`, calibrated), optional `MAX30102` (`not_connected` handled gracefully), debounced SOS (`D6`), passive buzzer (`D5` `tone()`), `HW-478` RGB (`D8`/`D0` + `100 Ω`), `D7` fan gate ready.
- **Connectivity & Apps:**
  1. Offline local AP dashboard: `SAFEHALO-UNIT01` → `http://192.168.4.1` (zero internet needed).
  2. Cloud Firebase RTDB sync + [supervisor-app/index.html](file:///c:/Users/Burhan/Documents/SafeHalo/supervisor-app/index.html) (no separate Android app build required).
- **Docs Drafted:** `README.md`, `SYSTEM_ARCHITECTURE.md`, `HARDWARE_INVENTORY.md`, `WIRING_AND_PINMAP.md`, `POWER_SAFETY_CHECKLIST.md`, `LIMITATIONS.md`, `TEST_PLAN.md`, `TEST_LOG.md`.

---

## Day 1 — Tomorrow (Nov 30): Lab Multimeter + Soldering + 20-Min Run
1. **Multimeter & Power Check (`docs/POWER_SAFETY_CHECKLIST.md`):**
   - Measure 18650 cell polarity (`Red = +`, `Black = -`, `~3.0–4.2 V`).
   - Connect cell to `TP4056 B+/B-` (never cut both wires together).
   - Connect `TP4056 OUT+/OUT-` → rocker switch → `MT3608 VIN+/VIN-` (**nothing on `VOUT` yet**).
   - Measure `MT3608 VOUT+/VOUT-` and turn blue trimmer until **`5.00 V`**.
2. **Fan Bench Test (`HW-517`):**
   - Solder headers/wires to `HW-517` `J1` (`TRIG/PWM`, `GND`).
   - Test **1 fan** on `5.00 V` with `D7` (`'f'` command), then **2 fans**. Check for NodeMCU resets or hot boards.
   - *Fallback if power sags or time runs short:* Leave fans disconnected and power the NodeMCU from a standard 5 V USB power bank.
3. **20-Minute Soak (`T-15`):**
   - Run for 15–20 min (`Uptime >= 900–1200 s`), verify stable `Heap`, test SOS + offline AP fallback, and record results in `docs/TEST_LOG.md`.

---

## Day 2 — Dec 1: Non-Structural Helmet Mounting + Evidence Pack
1. **Mount Electronics Safely (NO drilling/cutting shell or liner):**
   - Use Velcro straps, zip-ties through existing vents, double-sided foam tape, and an insulated enclosure for battery/TP4056/MT3608.
   - Expose `BMP280` to ambient air away from NodeMCU heat and fan exhaust.
   - Secure `MPU6050` flat/rigidly; mount SOS button on accessible side rim; keep `HW-478` RGB visible.
   - Insulate all exposed solder pads with electrical tape or heat-shrink.
2. **Post-Mount Check:** Re-run 5-minute sensor + SOS + dashboard check after mounting.
3. **Capture Submission Media (`hardware/photos/` & `docs/presentation/`):**
   - Clear photos of workbench + mounted helmet + battery insulation.
   - Screenshots of dashboard (Normal + SOS Active, never showing `Secrets.h` password).

---

## Day 3 — Dec 2: Final Submission & Live Demo
- Keep `SAFEHALO-UNIT01` (`192.168.4.1`) ready as your **guaranteed offline demo** if school Wi-Fi/internet drops, and `Proxy-Network` + `supervisor-app/index.html` when internet is available.
- Present honestly using `docs/LIMITATIONS.md` (educational early-warning prototype, not certified PPE/medical device).
