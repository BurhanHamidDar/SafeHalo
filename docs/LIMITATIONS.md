# SafeHalo — Known Limitations & Safety Boundaries

1. **Educational Prototype Only (Not Certified PPE or Medical Device):**
   - SafeHalo is an early-warning awareness prototype. It does **not** certify helmet impact protection, diagnose heatstroke/hypoxia, determine fitness for work, or replace hydration, shade, rest, or medical care.
2. **Environmental Sensor (`BMP280` `chipID=0x58`):**
   - The connected module at `0x76` identifies as a **BMP280** (`0x58`), which measures **ambient air temperature and barometric pressure only**—it has **no humidity sensor**. Humidity is honestly reported as `Unavailable (BMP280)` (`null` in JSON) and never fabricated.
   - Ambient temperature is not core body temperature and cannot compute Wet-Bulb Globe Temperature (WBGT) because globe temperature and wind speed are not measured.
   - All environmental caution thresholds (`35.0 °C` demo band) are provisional prototype demonstration values, not medical or occupational limits.
3. **Motion Sensing (`MPU6050`):**
   - Reports calibrated gyroscope rates, 3-axis acceleration, acceleration magnitude, and basic `stationary` / `moving` state.
   - Does **not** claim guaranteed fall detection; fall-like event classification is intentionally withheld without a controlled test dataset.
4. **Optional `MAX30102` Pulse / SpO₂ Module:**
   - Software driver, detection, and UI states are built in, while the physical MAX30102 module is currently unavailable/disconnected (`status: not_connected`).
   - Even when connected, optical pulse/SpO₂ requires steady skin contact and yields non-clinical estimates only.
5. **Cooling Fans & Portable Battery Power (Pending Multimeter Check):**
   - `HW-517` MOSFET boards (`J1`), `TP4056 B-68`, `MT3608`, and the `3.7 V 2600 mAh` cell have been physically inspected, but battery/`MT3608` connection remains **blocked until a multimeter is available** to confirm cell polarity and set `MT3608` `VOUT = 5.00 V`.
   - Battery state in the dashboard honestly reports `Not monitored` (no voltage-divider circuit is wired to `A0`).
6. **Helmet Integration:**
   - Electronics are currently on the workbench. When the physical helmet arrives, only removable, non-structural mounts may be used (no drilling, cutting, or modifying the shell or liner).
7. **Prototype Security Boundaries:**
   - Local AP (`SAFEHALO-UNIT01`) and demo Firebase RTDB `/safehalo` rules are intended strictly for controlled school demonstration without personal worker data.
