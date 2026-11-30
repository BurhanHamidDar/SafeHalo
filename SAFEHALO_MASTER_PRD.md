# SAFEHALO — MASTER PRODUCT REQUIREMENTS DOCUMENT

**Document type:** Product Requirements Document + implementation brief for the Antigravity coding agent  
**Version:** 1.0  
**Prepared:** 29 November 2026  
**Target submission:** 2 December 2026  
**Target prototype integration:** 1 December 2026  
**Project team:** Burhan Hamid and Hazik Hameed  
**School:** Ayesha Ali Academy (AAA), Kanipora, Kulgam, Jammu & Kashmir  
**Project theme:** Science and Innovation for Sustainability  
**Sub-theme:** Health and Well-being

---

## 0. Instructions to the Antigravity agent

You are the primary engineering and coding agent for SafeHalo. Treat this document as the authoritative product brief, but **inspect the actual workspace and hardware notes before changing anything**. ChatGPT is assisting with planning, explanations, debugging, and reviews; Antigravity is the main workspace and implementation environment.

### Non-negotiable working rules

1. **Preserve working code.** Inspect the existing sketches and files first. Back up or commit the current working sensor test before refactoring it. Never silently overwrite a known-working sketch.
2. **Build incrementally.** Implement and test one subsystem at a time. Do not generate a huge firmware file and assume it works.
3. **Compile after every meaningful firmware change.** Report the exact compile result and any library/version requirements. Do not say a feature works just because code was written.
4. **Do not fabricate sensor values.** A missing sensor must be shown as `Not connected` / `Unavailable`, never replaced with sample values that look real.
5. **Optional MAX30102 is part of the final design.** Include its driver, detection, data model, and dashboard fields now. It is currently not available/working, so the rest of SafeHalo must continue without it. Once the physical sensor is connected, the expected workflow should be upload the already-prepared firmware, detect it, and validate its readings—not redesign the application.
6. **Do not assume unknown hardware pinouts.** Confirm the exact RGB module pins, buzzer module pins, push-button wiring, MOSFET-driver input pins, and power-module pads before assigning final GPIOs or applying power.
7. **Do not connect fans to ESP8266 GPIO pins.** The fans must be switched through verified driver circuitry. Confirm 3.3 V logic compatibility and common ground.
8. **Do not connect the battery during initial logic-level wiring or breadboard debugging.** Use USB power for controller and sensor development. Battery integration is a separate, reviewed task.
9. **No helmet-shell drilling, cutting, or structural modification.** Use removable/non-structural mounts only. The physical helmet is not yet available.
10. **Be honest about safety claims.** SafeHalo is an educational early-warning prototype. It is not a certified PPE product or medical device. It cannot diagnose heatstroke, determine fitness for work, guarantee a fall, or replace rest, shade, hydration, first aid, or medical care.
11. **Prioritise a dependable demonstration over feature count.** With a 2 December 2026 submission, the minimum working system is more important than cloud services, fancy UI, machine learning, or unnecessary frameworks.
12. Before each major task, state: files to be changed, wiring assumptions, dependencies, test procedure, and expected result. After the task, report what was actually verified and what remains untested.

### First action in the workspace

Create or update `README.md` with the actual project status; inspect the existing Arduino sketch and preserve it. Then create the project structure described in Section 13. Do not start by rewriting all firmware. First make a hardware/pin audit and a buildable baseline.

---

# 1. Product overview

## 1.1 Product name

**SafeHalo — An Intelligent Safety Helmet for Early Warning of Heat and Worksite Safety Risks**

## 1.2 Product vision

SafeHalo is a prototype safety-helmet system intended to help improve awareness of potentially unsafe environmental conditions and selected worker-safety events. Sensors mounted on or associated with a helmet collect environmental and motion information. A microcontroller processes this information, activates local warnings, and shares available status with a nearby supervisor's mobile dashboard over Wi-Fi.

The design must remain modular. It must operate locally when the phone or network is unavailable, and it must tolerate an optional sensor being absent. The prototype is first developed and tested on a workbench; once the helmet is available, the tested electronics are transferred to it using safe removable mounts.

## 1.3 Problem being addressed

Outdoor and physically demanding work can expose people to hot environments, changing weather, fatigue, and accidental falls or impacts. Workers and supervisors may not always have continuous awareness of changing environmental conditions or an easy way to raise an emergency alert. SafeHalo explores how affordable sensors, local alarms, and a simple supervisor interface can improve situational awareness.

## 1.4 Intended users

- **Worker / wearer:** wears the prototype and receives immediate local warnings; can trigger the manual SOS button.
- **Supervisor:** views the connected device's latest readings, connectivity, sensor availability, and alerts on a phone.
- **Demonstrator / evaluator:** observes the sensor readings, local alert actions, and dashboard during a controlled school demonstration.

## 1.5 Intended environment

Initial testing is on a classroom/workbench. Later demonstrations may use a controlled outdoor environment. Do not perform intentional dangerous heat exposure, falls, impacts, or strenuous tests on a person. Demonstrate the sensors safely using controlled movements and ordinary environmental changes.

---

# 2. Scope and boundaries

## 2.1 In scope for the prototype

- ESP8266-based main controller firmware.
- BME280 environmental readings: ambient temperature, relative humidity, and pressure.
- MPU6050 accelerometer and gyroscope readings, basic calibration, orientation/movement monitoring, and carefully labelled possible-fall/movement-anomaly logic if validated.
- MAX30102 support in firmware and dashboard as an **optional, auto-detected sensor**. When connected and giving quality readings, it may estimate pulse rate and SpO₂. When absent, the firmware and app continue normally.
- Manual SOS push button.
- Active buzzer warning.
- RGB LED warning/status indication, subject to confirming the exact module pinout.
- Two 5 V brushless DC fans controlled by appropriate MOSFET driver modules, subject to power and logic-level validation.
- Local 2.4 GHz Wi-Fi connection between the ESP8266 and supervisor phone.
- Mobile-first web dashboard served locally by the ESP8266; it should work without internet access.
- Sensor/actuator status reporting, clear unavailable states, basic event list, and serial diagnostics.
- Bench testing, power validation, safe removable helmet integration, and demonstration documentation.

## 2.2 Explicitly not required for the 2 December prototype

- Cloud backend, database, accounts, multi-worker fleet management, or internet-dependent operation.
- Firebase, Supabase, Neon, push-notification infrastructure, or a hosted service.
- A full native Android application. The initial “mobile app” is a mobile-friendly local web dashboard. It may be made installable as a lightweight PWA later if time allows.
- AI/ML-based medical predictions, diagnosis, automatic worker fitness scoring, or automated medical decisions.
- Certified heat-stress, core-body-temperature, or medical SpO₂ claims.
- GPS tracking, cellular connectivity, SIM, or long-range radio.
- A guaranteed fall-detection system. The MPU6050 can only support a prototype movement anomaly / possible-fall indication after careful testing.
- Long-term cloud history or analytics.

## 2.3 Stretch features only after core acceptance criteria pass

- PWA install prompt and offline app shell.
- Wi-Fi station mode to join a known local router, in addition to the preferred direct access-point demonstration mode.
- CSV export of locally collected test data.
- Configurable environmental alert bands from the dashboard, protected from accidental changes.
- A second ESP8266 as a spare or separate test controller. The purchased second board is not required for the primary architecture.

---

# 3. Current project state — source of truth

The following reflects the team's reported state as of 29 November 2026. The agent must verify the workspace and physical hardware before assuming a detail.

## 3.1 Hardware already purchased / available

| Component | Quantity | Role | Current known status |
|---|---:|---|---|
| NodeMCU ESP8266 development board | 2 | Main controller and spare/test board | One board has been used successfully with Arduino IDE and Serial Monitor |
| BME280 module | 2 | Ambient temperature, humidity, pressure | A BME280 has been detected on I²C and incorporated into sensor testing; verify the exact connected board |
| MAX30102 module | 1 | Pulse-rate and SpO₂ estimation | Not currently working/available for integration; support must remain in code as optional |
| MPU6050 module | 1 | Acceleration and gyroscope | Detected and returning live readings |
| 5 V 4020 brushless DC fan, 40 × 20 mm | 2 | Supplementary airflow | Purchased; individual and combined current must be measured before battery operation |
| MOSFET trigger/switch driver advertised as 15 A / 400 W | 2 | Fan switching | Purchased; exact module topology, pinout, 3.3 V input compatibility and ratings must be verified |
| Active buzzer module | 1 | Local audible warning | Purchased; confirm pinout and active polarity |
| Arduino-compatible RGB LED module | 1 | Visual status/warnings | Purchased; exact module type and pins must be inspected |
| Red 2-pin momentary push button (PBS-11B, no-lock) | 1 | Manual SOS | Purchased; use suitable pull-up/debounce design |
| 2-pin mini SPST rocker switch | 1 | Main power switch | Purchased |
| 3.7 V 2600 mAh Li-ion cell/battery | 1 | Portable power source | Purchased; battery chemistry and protection details must be verified on the actual cell/board |
| 18650 cell holder | 1 | Battery holder | Purchased |
| TP4056 1 A Micro-USB charging module | 1 | Single-cell charger | Purchased; confirm whether it is a protected variant and identify B+/B-/OUT+/OUT- pads, if present |
| MT3608 DC-DC boost module | 1 | Step-up converter | Purchased; output current/thermal capability must be measured for actual load |
| 100 Ω resistors | Available | Possible LED current limiting / signal use | Only value confirmed in inventory; do not assume they suit every LED circuit |
| Jumper wires, heat-shrink tubing, breadboard | Available | Prototype wiring | Available |

**Not purchased/confirmed:** MLX90614 infrared temperature sensor. Do not include a non-existent MLX90614 feature in the implemented feature list. If later added, describe its reading as skin-surface temperature, not core temperature.

## 3.2 Verified controller setup

- Windows 11 development PC.
- Arduino IDE installed.
- Board selection used: NodeMCU 1.0 (ESP-12E Module).
- Serial Monitor at 115200 baud.
- Initial controller upload and serial communication succeeded.

## 3.3 Known working I²C wiring

The current sensor test uses the ESP8266 hardware I²C pins as follows:

| Signal | NodeMCU pin | ESP8266 GPIO |
|---|---|---:|
| SDA | D2 | GPIO4 |
| SCL | D1 | GPIO5 |
| Sensor supply | 3V3 | 3.3 V rail (only if supported by breakout) |
| Ground | GND | Common ground |

The BME280 and MPU6050 are intended to share the same SDA, SCL, 3.3 V, and GND rails. Reported typical I²C addresses are BME280 `0x76` (some boards use `0x77`) and MPU6050 `0x68` (some boards use `0x69`). Confirm by scan rather than hardcoding assumptions.

## 3.4 Current test evidence

- The I²C scanner previously detected an address at `0x76`.
- The team subsequently reported that both BME280 and MPU6050 are detected.
- The integrated firmware produced plausible MPU6050 readings, including acceleration magnitude around 1 g and small stationary gyroscope offsets. This indicates communication is functioning, but calibration and repeatability still need testing.
- A prior MAX30102 test did not produce usable readings. The MAX30102 is not to block the rest of the prototype.

The agent must not claim that the entire prototype, fan power system, battery system, mobile dashboard, heat alerts, or fall logic has been validated until those tests have actually been completed.

---

# 4. System architecture

## 4.1 Recommended architecture

Use **one primary NodeMCU ESP8266** as the embedded controller. It reads sensors, runs local logic, drives local alerts/actuators, and exposes a small HTTP API plus the dashboard over its 2.4 GHz Wi-Fi access point.

The phone connects directly to the SafeHalo Wi-Fi network and opens the local dashboard in its browser. Internet access is not required for the core demonstration.

```text
 BME280 ─────┐
 MPU6050 ────┼── I²C (SDA D2 / SCL D1) ──┐
 MAX30102 ───┘          optional         │
                                         ▼
 Push button ───────────────────> NodeMCU ESP8266
                                         │
                     ┌───────────────────┼────────────────────┐
                     ▼                   ▼                    ▼
               Local safety        Wi-Fi AP + HTTP       Diagnostics
                 outputs              + dashboard         Serial USB
                     │                   │
          ┌──────────┼─────────┐         ▼
          ▼          ▼         ▼    Supervisor phone
        Buzzer     RGB LED   MOSFETs    local browser
                              │
                           2 × fans
```

## 4.2 Core operating principles

1. Local safety outputs must not depend on a phone, cloud service, or internet connection.
2. Sensor modules are independent. A missing MAX30102 must not prevent the BME280, MPU6050, SOS, buzzer, LED, or dashboard from starting.
3. Each sensor has an explicit state: `initialising`, `connected`, `not_connected`, `read_error`, or `data_invalid` as appropriate.
4. Values must include units and an age/timestamp where practical.
5. The dashboard must distinguish a real zero reading from an unavailable reading.
6. Wi-Fi loss must not stop local sensor sampling or local alarms.
7. A controller reboot must leave fan outputs and other actuators in a safe OFF state until firmware has explicitly initialised and validated them.
8. Use non-blocking timing (`millis()`) for normal operation. Avoid long delays that prevent SOS response, sensor updates, or web-server servicing.

---

# 5. Firmware requirements

## 5.1 Platform and implementation approach

- Controller: NodeMCU ESP8266 / ESP-12E.
- Primary development environment: Arduino IDE-compatible C++ firmware, maintained in the Antigravity workspace.
- Keep dependencies small and documented.
- Use `Wire` for I²C.
- Existing BME280 library in use: Adafruit BME280 (plus Adafruit Unified Sensor dependency if required by the installed version).
- MPU6050 may continue with the already-tested direct-register implementation or a stable library, but do not change a working method without a reason.
- Include MAX30102 support using a maintained ESP8266-compatible driver/library. A SparkFun MAX3010x-compatible library is an acceptable candidate; confirm the actual include names, API, and installed version before implementation. Install the software dependency now, even though the physical sensor is not currently working, so the project compiles with MAX30102 support enabled.
- Record dependency names and versions in `README.md` and a library/dependency note.

## 5.2 Firmware modules

Implement clear modules rather than one monolithic sketch:

- `Config`: constants, device name, Wi-Fi configuration, configurable thresholds, feature flags.
- `PinMap`: one central source of truth for the final verified GPIO mapping.
- `SensorManager`: sensor discovery, initialisation, periodic reads, timestamps, validity, and failure isolation.
- `BME280Manager`: temperature, humidity, pressure.
- `MPU6050Manager`: raw/converted acceleration and rotation, calibration, orientation/motion metrics.
- `MAX30102Manager`: optional sensor discovery, IR/red samples, contact/signal-quality handling, pulse/SpO₂ estimate state.
- `AlertManager`: environmental caution logic, movement anomaly logic, alert severity, cooldown/hysteresis.
- `ActuatorManager`: buzzer, RGB LED, fans, safe startup states.
- `SOSManager`: button debounce, emergency latch/acknowledgement, event recording.
- `NetworkManager`: access-point setup, connection state, HTTP service.
- `Api`: JSON status/event endpoints.
- `Dashboard`: compact static HTML/CSS/JS in ESP8266 flash filesystem (LittleFS) or another verified method suitable for the available flash size.

Keep a simple single-file `.ino` only if the current toolchain makes multi-file compilation unreliable under the deadline. Modularity and successful compilation matter more than folder purity.

## 5.3 Sensor sampling and data model

Suggested initial sampling targets (adjust after stability tests):

- BME280: every 1–2 seconds.
- MPU6050: sample frequently enough to observe movement; calculate a stable summary for the dashboard at approximately 5–10 updates per second if the controller remains responsive. Do not flood serial output.
- MAX30102: sample using the selected library's required rate and buffer strategy. The sensor requires stable skin contact and signal-quality validation. Do not calculate or publish measurements from poor/no contact.
- Dashboard status: approximately once per second; do not poll faster than needed.

Use a predictable internal data model. Example only—actual field names may be refined, but preserve equivalent information:

```json
{
  "device": {
    "name": "SafeHalo",
    "firmware_version": "0.1.0",
    "uptime_seconds": 0,
    "wifi_mode": "access_point",
    "phone_connected": false
  },
  "sensors": {
    "bme280": {
      "status": "connected",
      "temperature_c": null,
      "humidity_percent": null,
      "pressure_hpa": null,
      "updated_ms_ago": null
    },
    "mpu6050": {
      "status": "connected",
      "accel_x_g": null,
      "accel_y_g": null,
      "accel_z_g": null,
      "accel_magnitude_g": null,
      "gyro_x_dps": null,
      "gyro_y_dps": null,
      "gyro_z_dps": null,
      "motion_state": "unknown"
    },
    "max30102": {
      "status": "not_connected",
      "contact_detected": false,
      "signal_quality": "unavailable",
      "heart_rate_bpm": null,
      "spo2_percent": null,
      "measurement_valid": false
    }
  },
  "alerts": {
    "overall_level": "normal",
    "sos_active": false,
    "active_alerts": []
  },
  "actuators": {
    "buzzer_active": false,
    "led_state": "normal",
    "fan_1_on": false,
    "fan_2_on": false
  }
}
```

Never display placeholder `null` values as `0`. The UI must render a clear em dash or `Unavailable` label.

## 5.4 BME280 requirements

- Detect at `0x76` or `0x77`.
- Read ambient temperature in °C, relative humidity in %, and pressure in hPa.
- Check each reading for finite and plausible numeric output; flag failures instead of silently displaying corrupted values.
- Do not call ambient air temperature body temperature or core temperature.
- Sensor placement and board self-heating can affect readings. Keep the BME280 away from ESP8266/regulator heat and direct fan exhaust where possible. Explain the limitation in project documentation.
- Environmental alert bands must be configurable and explicitly labelled **prototype demonstration settings**, not medical or certified occupational heat-stress limits. Do not choose or present medical thresholds without a validated source and review.
- Use averaging and hysteresis to avoid rapidly flickering warning states. Include a short persistence period before escalating a caution state.

## 5.5 MPU6050 requirements

- Detect at `0x68` or `0x69`.
- Read 3-axis accelerometer and 3-axis gyroscope values.
- Convert raw acceleration to `g` and gyroscope to degrees per second using the configured full-scale ranges. Make those ranges explicit in code.
- Include a stationary calibration routine for gyro bias. Explain how the user should leave the sensor still during calibration.
- Provide acceleration magnitude and a basic motion/orientation summary.
- Never label a simple threshold crossing as a confirmed fall.
- If a prototype possible-fall heuristic is implemented, it must combine multiple signals (for example, unusual acceleration followed by a changed orientation and a period of low movement), have a cooldown, be configurable, and be described as **possible fall / movement anomaly — verify with the worker**. Do not use it to make life/safety decisions.
- Test with careful hand movements and gentle tilt only. Do not drop the module, helmet, or a person.

## 5.6 MAX30102 requirements — optional hardware, included software

- Include full compile-time support and runtime detection now.
- Expected I²C address: normally `0x57`; use scan/detection rather than assuming it is present.
- At boot, attempt initialisation. If absent, set status to `not_connected`, log a one-line message, and continue all other functions.
- If detected but no finger/ear contact or signal quality is poor, set status such as `waiting_for_contact` / `poor_signal`; do not publish a numeric pulse or SpO₂ result as valid.
- Only show pulse rate and SpO₂ when the algorithm reports valid, stable readings. Include a signal/validity indication and discard transient values.
- MAX30102 readings are estimates from a suitable stable skin-contact location, not clinical measurements. They do not diagnose heat illness, oxygen deprivation, or fitness for work.
- The future connection procedure should require only wiring the module to the shared I²C bus (3.3 V, GND, SDA, SCL, subject to the actual breakout's voltage requirements), uploading the already-prepared firmware if needed, and validating contact/readings. Do not claim literally plug-and-play until the exact module is tested.
- The dashboard must always include the MAX30102 card. When absent, show `Sensor not connected — optional module`; when connected but not acquiring, show the actual state.

## 5.7 SOS button requirements

- Configure input with a suitable pull-up/down arrangement based on the verified wiring.
- Debounce in software (initial target 30–60 ms; verify on real button).
- A deliberate press must immediately create an SOS event and latch it until acknowledged/cancelled according to a documented interaction.
- Avoid repeated SOS events while the button is held.
- Provide strong local feedback: distinctive buzzer pattern and red LED indication.
- Show `SOS ACTIVE` prominently on the dashboard while connected.
- Keep local alarm operation independent of Wi-Fi. If the phone is disconnected, the local alarm must still activate.
- Clearly label that remote supervisor notification is available only while a supervisor phone is connected to the local Wi-Fi/dashboard. No cloud/SMS notification is included in the baseline.

## 5.8 Buzzer and RGB requirements

- Confirm buzzer module voltage, pinout, active-low/active-high behaviour, and current before wiring.
- Create distinct, simple patterns for: normal/ready, environmental caution, possible movement anomaly, and SOS. Avoid continuous unnecessarily loud sound.
- Confirm whether the RGB module is a common-anode, common-cathode, three-pin, four-pin, or integrated-driver device. Do not assume polarity or number of GPIOs.
- Use colours consistently: green = normal/ready, yellow/amber = caution, red = emergency/SOS, blue or another available colour = system/connectivity status. If the actual module cannot display all colours reliably, document the supported states rather than pretending.
- Add current-limiting resistors where required by the actual module. Do not assume the available 100 Ω resistors are correct for every RGB LED.

## 5.9 Fan requirements

- Two 5 V 4020 brushless fans, each controlled through a verified MOSFET driver.
- Never power a fan from a GPIO. Use the fan's suitable external supply and MOSFET switching topology.
- Confirm fan polarity, rated current, startup/stall current, driver input voltage requirement, driver topology, and thermal behaviour.
- Confirm the MOSFET driver can be fully driven by a 3.3 V ESP8266 GPIO. The advertised 15 A / 400 W rating is not proof of 3.3 V logic compatibility or suitability.
- Use a common ground between controller and driver supply when the selected topology requires it.
- Add appropriate flyback/suppression only where required by the actual load/driver design; brushless fan electronics differ from a bare inductive DC motor. Do not add components blindly.
- Start with one fan on a current-limited/known-safe bench supply, then test two fans. Measure supply voltage and current; check for NodeMCU resets, driver heating, and unstable Wi-Fi.
- Local fan behaviour must be conservative and configurable. The fans provide supplementary airflow only; they do not make dangerous heat exposure safe or treat heat illness.
- Provide manual/test control for the demonstration only if it can be safely operated. Prevent accidental startup during boot or firmware upload.

## 5.10 Main loop and reliability

- Use non-blocking state machines and `millis()` scheduling.
- Check sensor freshness. A stale reading must become `stale`/`read_error`, not remain presented as live forever.
- Separate warning state from sensor connectivity state.
- Maintain a small in-memory recent-event buffer; do not write every sample to flash (avoid flash wear).
- Serial diagnostics should be concise and structured, with optional debug mode.
- If one optional sensor fails during runtime, keep the other sensor and actuator services operating.
- On boot/reset, explicitly initialise fans OFF, buzzer OFF, and LED to a known safe state before normal logic starts.

---

# 6. Mobile supervisor dashboard

## 6.1 Product definition

For this deadline, the “mobile app” is a **mobile-first local web dashboard** served by the ESP8266. The supervisor uses an Android/iOS phone browser to connect to the SafeHalo Wi-Fi network and visit the device's local address. It must work without mobile data or internet once connected to the device AP.

Do not spend the deadline building a native Android application, cloud account system, or backend server. The dashboard can later be wrapped as a PWA or native app if the project advances.

## 6.2 Preferred connection mode

- ESP8266 starts a clearly named 2.4 GHz Wi-Fi access point, for example `SAFEHALO-SETUP` or a device-specific name.
- Use a configurable non-default password of at least eight characters. Do not publish credentials in screenshots or final report.
- Phone connects to the AP and opens the documented local URL (for example, the device's AP gateway address; verify the actual address in firmware).
- Internet is not required. Explain to the phone user that “no internet” on this Wi-Fi is expected.
- Keep AP mode as the default demonstration path. Station mode is a stretch feature only.

## 6.3 UI style

- Professional, minimal, readable, high contrast, and mobile-first.
- Avoid childish colours, excessive gradients, emoji decoration, glassmorphism, flashing animations, and fake charts.
- Use clear text, restrained colours, simple status indicators, large touch targets, and accessible typography.
- Design for a phone screen first; adapt cleanly to a desktop browser for development.
- No React/Next.js or large bundler for the baseline. Use plain HTML, CSS, and JavaScript to keep ESP8266 memory and build complexity low.

## 6.4 Required screens / sections

### A. Overview dashboard

- Device name and connection status.
- Overall state: `Normal`, `Caution`, `Emergency`, or `Device issue` with text as well as colour.
- Latest ambient temperature and humidity.
- Pressure may be shown under secondary details.
- Motion status from MPU6050: `Stationary`, `Moving`, `Possible anomaly`, or `Unavailable`—only use states implemented and tested.
- MAX30102 card: pulse and SpO₂ when valid; otherwise show a precise unavailable/contact/quality state.
- Fan status and local actuator state.
- Most recent alert and its time/uptime.

### B. Live monitoring

- Current sensor values and units.
- Sensor availability and last-update age.
- Clear status when a sensor is disconnected or stale.
- No fabricated historical chart. A small live trend may be added only if it is generated from actual readings stored in browser memory.

### C. Alerts and events

- SOS event, environmental caution, possible movement anomaly, sensor failure, and device reconnect events.
- Timestamp based on device uptime or a real clock if one is actually available. Do not invent wall-clock time when no RTC/NTP is configured.
- SOS must be visually prominent and remain visible until acknowledged/cleared through the defined flow.

### D. Device / sensor health

- BME280 status.
- MPU6050 status and calibration state.
- MAX30102 status and signal quality.
- Wi-Fi/AP and phone connection state.
- Firmware version and uptime.
- Battery state must be `Not monitored` unless a verified voltage-measurement circuit and calibration are implemented. Do not show a made-up battery percentage.

### E. Controls (restricted and conservative)

- Acknowledge/clear SOS using the defined state machine.
- Fan test controls may be provided for bench testing if the driver and power system are proven safe. Clearly label them as test controls.
- Do not expose arbitrary GPIO controls to the user.
- Do not allow remote disabling of safety warnings without a deliberate confirmation and a clear state display.

## 6.5 Data transport / endpoints

Use a lightweight HTTP API. A simple 1-second polling loop is preferred over a large WebSocket stack unless testing shows it is necessary and the memory budget is safe.

Suggested endpoints:

- `GET /` — dashboard entry point.
- `GET /api/status` — current structured JSON state.
- `GET /api/events` — recent event list.
- `POST /api/sos/acknowledge` — acknowledge an active SOS if this is part of the approved interaction.
- `POST /api/fans/test` — optional, only if safe test controls are approved.

The exact endpoint names can change if the agent documents them. Return correct HTTP status codes and valid JSON. Do not expose an endpoint that allows arbitrary GPIO writes.

## 6.6 Network/security boundaries

- Local prototype only; do not claim secure enterprise networking.
- Use a non-default AP password.
- Keep credentials in a local configuration file excluded from version control where practical.
- Do not request personal information, location, phone number, or worker identity for the prototype.
- Do not send data to third-party servers.
- The dashboard must clearly indicate when the phone is disconnected/stale.

---

# 7. Alert and decision logic

## 7.1 Overall alert states

Use a small, predictable set:

- `NORMAL`: sensors available and no configured warning condition active.
- `CAUTION`: a configured environmental or movement warning condition persists.
- `EMERGENCY`: manual SOS active; optionally a separately validated severe prototype event if the project team explicitly enables it.
- `DEVICE_ISSUE`: required sensor/actuator/controller problem. An optional MAX30102 being absent must not make the whole device `DEVICE_ISSUE`.

## 7.2 Environmental caution

- Use BME280 ambient temperature and humidity to inform an environmental caution indicator.
- Any thresholds are provisional demonstration values, configurable in one place, and must be labelled accordingly.
- Do not present the status as a WBGT calculation; BME280 alone cannot calculate WBGT because it does not measure all required environmental inputs such as globe temperature and wind conditions.
- Do not present a universal “safe to work” or “unsafe to work” verdict.
- Use averaging, persistence, hysteresis, and clear explanation of what triggered the warning.
- State in the UI/report that environmental readings are local sensor observations, not a medical diagnosis or complete occupational heat-risk assessment.

## 7.3 Possible movement anomaly

- Start with raw acceleration magnitude, gyro magnitude, and orientation-change observation.
- Only add a fall-like event classifier after a controlled test matrix and false-positive review.
- Give the event a neutral name such as `Possible fall / movement anomaly`.
- Provide local feedback and ask for human verification.
- Never claim a guaranteed fall detection rate or use the prototype to replace a worker check-in process.

## 7.4 SOS priority

- Manual SOS has the highest priority.
- It must override routine buzzer/LED patterns and create an unmistakable local warning.
- It should remain latched until acknowledged by the defined physical/app flow.
- A Wi-Fi failure must not cancel the local SOS.

---

# 8. Hardware, pin planning, and electrical safety

## 8.1 Known I²C assignments

Keep these unless a tested reason requires change:

- SDA: D2 / GPIO4.
- SCL: D1 / GPIO5.
- Sensor supply: 3V3 only where the breakout supports it.
- Common GND.

All three sensor modules (BME280, MPU6050, optional MAX30102) may share the bus if their voltage levels, pull-ups, and addresses are compatible. Avoid stacking too many breakout-board pull-up resistors; inspect the modules if I²C becomes unstable.

## 8.2 GPIO/pin audit required before actuator integration

The ESP8266 has limited usable GPIOs and some pins have boot-strapping functions. The agent must make a pin-budget table before assigning all actuators. In particular:

- Keep I²C on D1/D2.
- Avoid using boot-sensitive pins (such as GPIO0/D3, GPIO2/D4, GPIO15/D8) for circuits that could force the wrong logic level during boot unless the complete electrical behaviour is verified.
- Do not use serial TX/RX for actuators if serial upload/debug is required.
- Check the exact RGB module: a 3-channel RGB LED may consume three outputs; a module with an onboard controller may use fewer.
- Check whether the active buzzer module is active-high or active-low.
- Use a dedicated input for SOS with a defined idle state.
- Two fans may need two control outputs. If the safe available GPIO count is insufficient, propose a verified hardware simplification or a small expander only after explaining the extra part and getting approval. Do not silently add unpurchased components.
- Put all final pin assignments in one `pins.h` / `PinMap` file and a wiring table.

## 8.3 Power system — mandatory review before battery operation

Available parts suggest a single-cell 3.7 V Li-ion source, TP4056 charger/protection board, and MT3608 boost converter supplying nominal 5 V loads. This is not yet a validated power design.

Before connecting the battery or operating both fans:

1. Read the actual battery label and confirm it is a suitable single-cell Li-ion 18650 (nominal 3.6/3.7 V) and inspect for damage/swelling.
2. Identify whether the TP4056 board includes protection. Confirm the board pads: some versions expose `B+`, `B-`, `OUT+`, `OUT-`; others may not include protection. Never guess pad identity.
3. Verify battery polarity and holder orientation with a multimeter before connection.
4. Measure each fan's running current and startup current using an appropriate supply/meter. Obtain the fan rating if available.
5. Verify the MT3608 module can deliver the combined load current at 5 V without excessive heating or output collapse. Small boost modules are often thermally/current limited; do not rely only on advertised peak figures.
6. Verify the MOSFET modules' true circuit topology, current path, 3.3 V gate/trigger compatibility, and thermal requirements.
7. Confirm how the NodeMCU is powered. If using a regulated 5 V output, feed only the correct board 5 V/VIN input as documented for that specific board. Never feed 5 V into the 3.3 V pin.
8. Establish a common ground where required by the switching design.
9. Do not connect USB and an external 5 V supply simultaneously unless the board's power-path arrangement is understood and safe.
10. Do not charge and operate the system simultaneously unless a proper power-path/load-sharing design is verified.
11. Test one fan first, then both. Watch for ESP8266 resets, Wi-Fi dropouts, converter/driver heating, and unstable voltage.
12. Add insulation, strain relief, a protected enclosure, and a physical power switch. Keep exposed battery terminals from touching conductive helmet parts/tools.

**Until those checks pass, use USB-powered controller/sensor tests and a separately verified bench supply for fan tests.**

## 8.4 Safe physical integration

- The helmet has not yet been obtained. Develop and test on the bench first.
- Do not drill, cut, melt, or structurally alter the helmet shell or impact-absorbing liner.
- Use removable external brackets, straps, or non-structural mounts that do not obstruct vision, hearing, retention straps, ventilation designed by the manufacturer, or the wearer's movement.
- Keep battery and wiring protected from impact, sweat, rain, and accidental short circuits.
- Do not put hot or heavy electronics where they can injure the wearer's head/neck.
- Keep the BME280 exposed to ambient air while shielded from direct fan exhaust, direct sunlight, and heat from the NodeMCU/boost converter as far as practical.
- MAX30102 must contact an appropriate skin location steadily (likely finger/ear for bench validation; a suitable wearable placement requires separate design). Do not claim a valid pulse/SpO₂ reading through the helmet shell or loose contact.
- Fans provide airflow only; they do not make a helmet heat-safe by themselves.
- Before any person wears the completed assembly, conduct a visual inspection, cable pull/retention check, electrical insulation check, heat check, balance/comfort review, and adult/supervisor review. Do not wear an unvalidated battery prototype during strenuous activity.

---

# 9. User experience and demonstration flow

## 9.1 Power-on sequence

1. Main switch is turned on (once power system is approved).
2. Firmware initialises outputs to safe states (fans OFF, buzzer OFF).
3. Controller starts Wi-Fi access point.
4. BME280 and MPU6050 initialise; MAX30102 is attempted but may be absent.
5. Serial log reports each sensor's exact state.
6. RGB indicates startup/ready where its circuit is verified.
7. Supervisor phone joins the network and opens dashboard.
8. Dashboard shows live values and any missing module transparently.

## 9.2 Normal demonstration

- Show ambient temperature and humidity updating.
- Tilt/move the MPU6050 gently and show the motion readings change.
- Show that MAX30102 is shown as unavailable when not connected, without disrupting other data.
- Demonstrate controlled fan test only after power review.
- Press SOS and show local buzzer/LED plus dashboard alert while phone is connected.
- Disconnect the phone Wi-Fi and show that local sensing/SOS still functions.

## 9.3 Demonstration safety

- Do not use a flame, heater, boiling water, or direct high heat to force a temperature warning.
- Do not drop the module or helmet to demonstrate a fall.
- Do not ask a person to hold their breath or perform strenuous activity to generate SpO₂/pulse readings.
- Use normal room conditions and gentle tilt/movement. Use a controlled warm environment only with adult supervision and no person exposed to unsafe heat.

---

# 10. Validation and acceptance criteria

The agent must maintain a test log with date, test setup, expected result, actual result, and pass/fail. A test is `PASS` only after it has been performed and observed.

## 10.1 Firmware / controller

- [ ] Firmware compiles for the selected NodeMCU ESP8266 board.
- [ ] Device starts without blocking or repeated reboot.
- [ ] Fans and buzzer remain OFF on boot until deliberately commanded.
- [ ] Serial output at 115200 is readable and reports build/version.

## 10.2 BME280

- [ ] Sensor detected at the discovered address.
- [ ] Temperature, humidity, and pressure fields produce finite readings with correct units.
- [ ] Readings update repeatedly without communication errors for at least 10 minutes.
- [ ] Sensor disconnection/failure is reported without freezing other functions.

## 10.3 MPU6050

- [ ] Sensor detected at the discovered address.
- [ ] Stationary acceleration magnitude is reasonably close to 1 g after orientation is accounted for.
- [ ] Gentle tilt changes axis values in a repeatable way.
- [ ] Gyro calibration reduces stationary bias.
- [ ] Sensor failure does not prevent BME280 or SOS functionality.
- [ ] No fall-detection accuracy claim is made without a defined test set.

## 10.4 MAX30102 optional operation

- [ ] With sensor absent, firmware compiles, boots, and continues; dashboard shows `Not connected`.
- [ ] With sensor connected, it is discovered at the expected address and initialises.
- [ ] Without skin contact, no valid pulse/SpO₂ numbers are displayed.
- [ ] With stable contact, readings are displayed only when the algorithm's validity/signal checks pass.
- [ ] Invalid/missing MAX readings do not block other system features.

## 10.5 SOS / local actuators

- [ ] Button has no spurious triggers from normal handling.
- [ ] One deliberate press creates one SOS event.
- [ ] SOS activates the defined local buzzer/LED pattern.
- [ ] SOS remains latched according to the documented reset/acknowledgement flow.
- [ ] Wi-Fi loss does not stop the local SOS alarm.
- [ ] No GPIO is directly powering a fan.

## 10.6 Fans / power

- [ ] Each fan runs through its driver and verified supply.
- [ ] Both fans run simultaneously without ESP reset or network instability.
- [ ] Driver and boost converter temperatures remain acceptable in the tested duration.
- [ ] Voltage/current measurements are recorded.
- [ ] Battery polarity, charger protection, boost output, and NodeMCU input path are verified before battery use.
- [ ] Battery runtime is measured rather than guessed.

## 10.7 Dashboard / network

- [ ] Phone can join SafeHalo AP and load dashboard without internet.
- [ ] Dashboard is usable on a common Android phone screen.
- [ ] Live values update and connection loss is visible.
- [ ] Missing MAX30102 is shown honestly.
- [ ] SOS is shown while phone is connected.
- [ ] Dashboard never displays fake battery percentage, fake history, fake sensor values, or false “all safe” guarantees.

## 10.8 End-to-end prototype

- [ ] A continuous 15–20 minute bench run completes without reboot or lockup.
- [ ] At least one SOS demonstration is successful.
- [ ] Sensor failure/absence is handled gracefully.
- [ ] Wiring is insulated, secured, labelled, and photographed.
- [ ] Helmet mounting is reviewed once helmet arrives; no structural modification made.
- [ ] A limitation/known-issues list accompanies the project.

---

# 11. Error handling and edge cases

| Scenario | Required behaviour |
|---|---|
| MAX30102 physically absent | Mark optional sensor not connected; all other features continue |
| MAX30102 detected, no contact | Show waiting for contact; publish no valid result |
| BME280 unavailable | Mark environmental sensor issue; do not invent temperature/humidity |
| MPU6050 unavailable | Mark motion unavailable; do not claim motion/fall sensing |
| One sensor fails during runtime | Isolate failure; continue remaining functions |
| Phone disconnects | Continue local sensing and local warning outputs |
| Wi-Fi fails to start | Continue local functions; report network issue through serial/LED if possible |
| SOS pressed | Local alarm takes priority; record event; dashboard updates if connected |
| Controller resets | Outputs default to safe OFF; boot and sensor statuses reinitialise |
| Fan supply drops / causes reset | Abort fan test, investigate power; do not keep retrying automatically |
| Sensor data stale | Mark stale/unavailable rather than presenting as current |
| Invalid or out-of-range sensor data | Flag invalid and exclude from alerts/calculations |

---

# 12. Submission documentation and presentation requirements

Prepare a concise, factual evidence pack for the 2 December 2026 submission:

1. Project title, team, school, theme and sub-theme.
2. Problem statement and proposed solution.
3. System block diagram and labelled hardware architecture.
4. Bill of materials with actual purchased items.
5. Wiring diagram based on the final verified pin map.
6. Photos of the workbench prototype and helmet integration (only after completed).
7. Screenshots of the actual dashboard.
8. Test table with observed results—not invented or estimated measurements.
9. Limitations and future improvements.
10. A short explanation of why MAX30102 is modular/optional in the current demonstration but included in final design.
11. A safety statement: educational prototype only; not a certified helmet or medical device.

### Suggested honest feature wording

- “Monitors ambient temperature and humidity” — only after BME280 readings are verified.
- “Tracks acceleration and rotation” — after MPU6050 operation is verified.
- “Prototype possible-fall / movement anomaly warning” — only if the logic has actually been implemented and tested; never say guaranteed fall detection.
- “Manual emergency SOS with local alarm” — after button, buzzer and LED tests pass.
- “Supervisor dashboard over local Wi-Fi” — after phone connection and API tests pass.
- “Optional pulse-rate and SpO₂ estimation via MAX30102” — only when the module is connected and stable readings are validated; otherwise identify it as designed but pending integration.
- “Supplementary airflow using two fans” — only after the fan/power tests pass.

---

# 13. Recommended workspace / repository structure

Use a simple, discoverable structure. Adapt only if the existing workspace already has a good structure; do not duplicate files unnecessarily.

```text
SafeHalo/
├── README.md
├── SAFEHALO_MASTER_PRD.md
├── docs/
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── HARDWARE_INVENTORY.md
│   ├── WIRING_AND_PINMAP.md
│   ├── POWER_SAFETY_CHECKLIST.md
│   ├── TEST_PLAN.md
│   ├── TEST_LOG.md
│   ├── LIMITATIONS.md
│   └── presentation/
├── firmware/
│   └── SafeHalo/
│       ├── SafeHalo.ino
│       ├── Config.h
│       ├── PinMap.h
│       ├── SensorManager.h
│       ├── BME280Manager.h
│       ├── MPU6050Manager.h
│       ├── MAX30102Manager.h
│       ├── AlertManager.h
│       ├── SOSManager.h
│       ├── ActuatorManager.h
│       ├── NetworkManager.h
│       └── Api.h
├── data/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── hardware/
│   ├── diagrams/
│   ├── photos/
│   └── datasheets/
└── tools/
    └── (small validation scripts only, if needed)
```

The precise header split is flexible. Do not create empty files merely to match the tree. Keep the project compilable throughout. If using LittleFS, document the exact upload process and ensure the dashboard assets fit the available flash partition.

---

# 14. Implementation plan and priority for the deadline

The target submission is 2 December 2026, so prioritise in this exact order. Do not let optional cloud/app polish displace hardware validation.

## Phase 0 — Workspace baseline (immediate)

- Inspect current workspace.
- Back up current working integrated BME280 + MPU6050 sketch.
- Record installed board package and library versions.
- Build a minimal compileable project from current working code.
- Confirm current I²C scan and integrated sensor output.

**Exit condition:** a reproducible baseline and no lost working code.

## Phase 1 — Sensor manager + optional MAX30102

- Refactor sensor initialisation and periodic reads.
- Add independent status handling.
- Add MAX30102 library dependency and code path now.
- Confirm absent MAX30102 does not break compilation or boot.
- Add stable JSON-like internal status model.

**Exit condition:** BME280 and MPU6050 work together; MAX30102 absent is handled gracefully.

## Phase 2 — SOS and warning indicators

- Confirm exact button/buzzer/RGB module pinouts.
- Complete pin budget and pin map.
- Implement debounced SOS button and local alert priority.
- Implement buzzer and LED patterns.
- Test with USB-powered NodeMCU and no battery/fans connected.

**Exit condition:** deliberate SOS press creates a repeatable local alarm without false triggers.

## Phase 3 — Fans and power (only after review)

- Verify each fan and MOSFET driver separately.
- Measure current and startup current.
- Verify 3.3 V control compatibility and safe ground reference.
- Test one fan, then two, using a verified supply.
- Review TP4056 protection, battery, boost and NodeMCU input path.
- Only then conduct a brief battery-powered test under supervision.

**Exit condition:** both fans run without resets or overheating and the complete power path is documented. If this cannot be proven safely by the deadline, leave fans disconnected and demonstrate the rest of the system honestly.

## Phase 4 — Local mobile dashboard

- Start ESP8266 AP.
- Add `/api/status` and `/api/events`.
- Serve compact HTML/CSS/JS from LittleFS or a verified alternative.
- Build overview, sensor, SOS, and device-health panels.
- Test with an actual phone, no internet.

**Exit condition:** phone can connect and view live sensor values plus current status.

## Phase 5 — End-to-end bench test

- Run the integrated system for 15–20 minutes.
- Test sensor readings, optional sensor absent, SOS, network disconnect, and safe actuator behaviour.
- Record real results, photographs, known issues, and limitations.

**Exit condition:** a stable, reproducible demonstration.

## Phase 6 — Helmet integration (when helmet arrives)

- Inspect helmet model and manufacturer instructions.
- Plan removable mounts and cable routing.
- Do not drill/cut/modify structural shell or liner.
- Keep weight balanced, electronics protected and sensors appropriately exposed.
- Test fit, comfort, retention, ventilation, and safe removal under adult/supervisor review.
- Re-run functional checks after mounting because vibration, cable length, airflow and sensor position can change readings.

**Exit condition:** physically secure and reviewed assembly; otherwise present the bench prototype and a documented mounting plan rather than unsafe installation.

---

# 15. Coding-agent execution protocol

For each task, Antigravity must use this response format in its implementation notes:

### A. Understanding
- What requirement is being implemented?
- Which current files and hardware are relevant?

### B. Assumptions and risks
- Which pinouts or electrical details are verified?
- Which are still unknown?
- What must remain disconnected while testing?

### C. Change plan
- Exact files to create/change.
- Libraries/dependencies required.
- Any changes to wiring.

### D. Implementation
- Make the smallest useful change.
- Keep configuration and pin mapping centralised.
- Add comments where wiring or safety is important.

### E. Verification
- Exact board/compile command or Arduino IDE steps.
- Compile result.
- Upload/test steps.
- Expected serial/dashboard output.
- Actual output supplied by the user.

### F. Remaining work
- What is working and verified?
- What is implemented but not hardware-tested?
- What is blocked by missing hardware?
- What is unsafe or not yet approved?

Never mark an item complete merely because a file exists. Use status labels:

- `VERIFIED` — tested on actual hardware and observed.
- `IMPLEMENTED / NOT TESTED` — code exists but has not been run on the hardware.
- `BLOCKED` — requires missing part or information.
- `DEFERRED` — intentionally postponed.
- `UNSAFE / DO NOT CONNECT` — electrical or mechanical design has not passed review.

---

# 16. Definition of success

SafeHalo is ready for the school submission when the team can demonstrate, truthfully and repeatably:

1. A NodeMCU controller running the integrated firmware.
2. Working BME280 ambient temperature/humidity readings.
3. Working MPU6050 movement/acceleration readings.
4. MAX30102 support present in the software and dashboard, with graceful `not connected` status until the sensor is available and validated.
5. A functioning manual SOS system with local warning feedback.
6. Safe fan operation only if the complete driver and power path has passed validation.
7. A phone dashboard connected over local Wi-Fi and showing real live values and sensor statuses.
8. Local operation continuing if the phone disconnects.
9. A labelled, safe, documented hardware prototype; helmet mounting only when the helmet is available and safe attachment has been reviewed.
10. A factual test log and clear limitations.

**The best SafeHalo submission is not the one with the most features claimed. It is the one with the most features genuinely demonstrated, clear engineering decisions, and honest safety limitations.**

---

# 17. Immediate first task for Antigravity

Start with these steps, in order:

1. Inspect and list all files in the current workspace. Identify the existing working BME280 + MPU6050 sketch.
2. Back it up as `docs/baseline/` or commit it to Git before editing.
3. Create `README.md` and copy this PRD into the project root as `SAFEHALO_MASTER_PRD.md`.
4. Record the real Arduino board package and installed library versions; do not assume them.
5. Build a pin audit table for I²C, SOS, buzzer, RGB LED, and two MOSFET inputs. Mark unknown module pins as `UNVERIFIED`; do not wire by guesswork.
6. Preserve the already-working I²C sensor acquisition code and add explicit sensor statuses.
7. Add optional MAX30102 support and its software dependency so the firmware can compile and run even when the sensor is absent.
8. Compile and test the firmware with only the currently available, verified sensor modules connected.
9. Do not proceed to battery wiring until the power checklist in Section 8.3 is completed.
10. Report the baseline, exact files changed, compile result, and the next single action for the user.

**End of PRD.**
