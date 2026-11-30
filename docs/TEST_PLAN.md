# SafeHalo — Phase 5 End-to-End Bench Test Plan (`T-15`)

**Goal:** Prove a reproducible 15–20 minute continuous run before the 2 December 2026 submission (PRD Section 10.8 & Section 14 Phase 5).

## Pre-Test Setup
- USB power only to NodeMCU (`COM4`), with `BMP280` (`0x76`), `MPU6050` (`0x68`), `PBS-11B` SOS button (`D6`), passive buzzer (`D5`), and `HW-478` RGB (`D8`/`D0` + `100 Ω`) wired cleanly.
- Battery, `TP4056`, `MT3608`, and fans remain **disconnected** until multimeter verification is completed.
- Serial Monitor open at `115200` baud; phone/PC open to both `http://192.168.4.1` (on `SAFEHALO-UNIT01`) and `supervisor-app/index.html` (via Firebase RTDB).

## Test Steps & Pass Criteria

1. **Boot & Safe Init (`0 min`):**
   - Device boots cleanly without reset loops; RGB turns **Green**, buzzer silent, `D7` LOW.
   - `BMP280` (`0x76`) and `MPU6050` (`0x68`, `cal=yes`) report `connected`; `MAX30102` reports `not_connected`.
2. **Gentle Sensor Verification (`1–3 min`):**
   - Hold `BMP280` gently near warm hand/cup (never flame/heater!) and observe temperature rising smoothly without spikes or `read_error`.
   - Tilt `MPU6050` gently by hand and verify `state=moving`, then set flat and verify `state=stationary`.
3. **SOS & Bidirectional Acknowledge (`3–5 min`):**
   - Press SOS button -> verify Red strobe + audible tone immediately, `SOS ACTIVE` appears in both dashboards.
   - Clear via **Acknowledge SOS** in Supervisor App (and test a second SOS cleared by 2-second physical hold).
4. **Offline / Network Disconnect Resilience (`5–8 min`):**
   - Temporarily turn off `Proxy-Network` hotspot/router.
   - Confirm helmet keeps sampling sensors, local SOS still triggers Red strobe + buzzer, and `http://192.168.4.1` still updates locally.
   - Turn `Proxy-Network` back on and confirm Firebase RTDB reconnects automatically (`[OK] Firebase RTDB connected`).
5. **Continuous Stability Soak (`8–20 min`):**
   - Let the system run continuously until `Uptime >= 900–1200 s` (15–20 minutes).
   - Observe **zero** WDT/brownout resets, **zero** `read_error` lockups, and stable `Heap` bytes on Serial Monitor.
6. **Evidence Capture:**
   - Save Serial Monitor snippet (boot + 15–20 min uptime), dashboard screenshots (normal + SOS active), and clear photos of the labelled bench wiring into `hardware/photos/`.
