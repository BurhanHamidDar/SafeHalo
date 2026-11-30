# SafeHalo — Step-by-Step Wiring Guide & Pin Map

**Controller:** NodeMCU 1.0 (`ESP-12E Module`)  
**Firmware Pin Source of Truth:** [PinMap.h](file:///c:/Users/Burhan/Documents/SafeHalo/firmware/SafeHalo/PinMap.h)

> **5 Safety Rules Before Connecting Anything**
> 1. **One Common Ground (`GND`):** Every `GND` / `-` wire across NodeMCU, sensors, buzzer, RGB LED, `HW-517` MOSFET, and `MT3608` **must** connect together.
> 2. **Never put `5 V` on `3V3`:** Sensors, buzzer, and RGB run on `3V3` (3.3 V). Only `MT3608 VOUT+` (`~5.0 V`) goes to `HW-517 VIN+` and NodeMCU `VIN` (`5V`).
> 3. **Always use the `100 Ω` resistors on RGB `R` and `G`:** `HW-478` has no onboard resistors. Never wire `R` or `G` straight to `D8`/`D0`.
> 4. **Never plug USB + `MT3608` into NodeMCU `VIN` at the same time:** Keep USB unplugged when running from battery `VIN`, or unplug `MT3608 VOUT+` from `VIN` while uploading code over USB.
> 5. **Turn the Rocker Switch OFF before charging:** Always switch OFF power to `MT3608` whenever you plug a Micro-USB charger into `TP4056`.

---

## 1. One-Glance NodeMCU Pin Cheat Sheet

| NodeMCU Pin | Connect To | Notes |
|---|---|---|
| **`D1`** *(GPIO5)* | All I²C **`SCL`** pins | Shared bus (`BMP280` + `MPU6050` + optional `MAX30102`) |
| **`D2`** *(GPIO4)* | All I²C **`SDA`** pins | Shared bus (`BMP280` + `MPU6050` + optional `MAX30102`) |
| **`D5`** *(GPIO14)* | Passive Buzzer **`I/O`** | Audible alarm via `tone()` |
| **`D6`** *(GPIO12)* | SOS Push Button **(Pin 1)** | Pin 2 goes to `GND` (no resistor needed) |
| **`D7`** *(GPIO13)* | `HW-517` MOSFET **`TRIG/PWM`** | Fan switch control (stays `LOW`/OFF on boot) |
| **`D8`** *(GPIO15)* | `100 Ω` resistor → `HW-478` **`R`** | Common-cathode `-` goes to `GND` |
| **`D0`** *(GPIO16)* | `100 Ω` resistor → `HW-478` **`G`** | Pulses briefly at boot (normal) |
| **`3V3`** | Sensors `VCC` + Buzzer `VCC` | Regulated 3.3 V output from NodeMCU |
| **`GND`** | Common Ground Bus | Tie all grounds here |
| **`VIN`** *(5V)* | `MT3608 VOUT+` *(~5.0 V)* | **Only connect when USB cable is unplugged!** |
| **`D3`, `D4`, `TX`, `RX`, `A0`** | **Leave Empty** | Boot/USB-Serial pins — do not wire modules here |

---

## 2. How Everything Connects (Big Picture)

```text
  USB / Battery Power (5V) ──▶ [NodeMCU ESP8266]
                                  │
      ┌───────────────┬───────────┼───────────┬──────────────┐
      ▼               ▼           ▼           ▼              ▼
  I2C (D1/D2)       (D6)        (D5)      (D8 / D0)        (D7)
  ┌─────────┐    ┌────────┐  ┌────────┐  ┌──────────┐  ┌──────────┐
  │ BMP280  │    │  SOS   │  │Buzzer  │  │  HW-478  │  │  HW-517  │◀── 5V from
  │ MPU6050 │    │ Button │  │Module  │  │ RGB LED  │  │  MOSFET  │    MT3608
  │(MAX30102│    └────────┘  └────────┘  │(+ 100 Ω) │  └────┬─────┘
  │  opt.)  │                            └──────────┘       ▼
  └─────────┘                                          1 or 2 Fans (5V)
```

---

## 3. Step-by-Step Wiring (Do One Step at a Time)

### Step A — Sensors (`BMP280` environmental + `MPU6050` motion)
All sensors share the **exact same 4 wires** using a breadboard row/rail:

| Sensor Pin | Connect To NodeMCU |
|---|---|
| `VCC` | **`3V3`** |
| `GND` | **`GND`** |
| `SDA` | **`D2`** |
| `SCL` | **`D1`** |

- Leave any extra pins (`CSB`, `SDO`, `XDA`, `XCL`, `AD0`, `INT`) **unconnected**.
- *(Optional future module)* If adding **`MAX30102`**, wire its `VIN/VCC -> 3V3`, `GND -> GND`, `SDA -> D2`, `SCL -> D1` to the same 4 shared rails.

---

### Step B — Manual SOS Push Button (`PBS-11B`, 2 Pins)

| Button Pin | Connect To NodeMCU |
|---|---|
| Pin 1 | **`D6`** |
| Pin 2 | **`GND`** |

- Either wire works on either pin (it is a non-polarized 2-pin switch).
- **Quick check:** Short press triggers SOS; holding for **2 seconds** clears SOS.

---

### Step C — 3-Pin Passive Buzzer Module (`GND`, `I/O`, `VCC`)

| Buzzer Pin | Connect To NodeMCU |
|---|---|
| `VCC` | **`3V3`** |
| `GND` | **`GND`** |
| `I/O` *(signal)* | **`D5`** |

---

### Step D — `HW-478` RGB LED (`B`, `R`, `G`, `-`)

| `HW-478` Pin | Through Part | Connect To NodeMCU |
|---|---|---|
| **`-`** *(cathode)* | Direct wire | **`GND`** |
| **`R`** *(Red)* | **`100 Ω` resistor** in series | **`D8`** |
| **`G`** *(Green)* | **`100 Ω` resistor** in series | **`D0`** |
| **`B`** *(Blue)* | — | **Leave empty** *(keeps `D7` free for fans)* |

> **Why Green + Red only?** Lighting `G` = Green (Normal), `R` + `G` = Yellow (Caution / Device Issue), `R` = Red (Emergency / SOS).

---

### Step E — 5 V Cooling Fan(s) & `HW-517` MOSFET Driver
Never wire fan wires straight to NodeMCU pins. The `HW-517` acts as an electronic switch controlled by `D7`.

#### 1. Control Pins (`J1` side of `HW-517`)
| `HW-517` `J1` Pin | Connect To NodeMCU |
|---|---|
| `TRIG / PWM` | **`D7`** |
| `GND` | **`GND`** |

#### 2. Power & Fan Screw Terminals (`HW-517` main pads)
| `HW-517` Pad | Connect To |
|---|---|
| **`VIN+`** | **`MT3608 VOUT+`** *(+5.0 V supply)* |
| **`VIN-`** | **`MT3608 VOUT-`** *(tied to NodeMCU **`GND`**)* |
| **`OUT+`** | **Fan Red wire(s) (`+`)** |
| **`OUT-`** | **Fan Black wire(s) (`-`)** |

- **2-Fan Setup:** Twist/join both Fan Red (`+`) wires into `OUT+`, and both Fan Black (`-`) wires into `OUT-` *(keep the 2nd `HW-517` board as a spare)*.
- **Safe bench test order:** Test while NodeMCU runs on **USB** first (keep `MT3608 VOUT+` disconnected from NodeMCU `VIN`). Only `MT3608 VOUT-` ties to NodeMCU `GND`. Type `f` in Serial Monitor to test the fan.

---

### Step F — Portable Battery Power Chain (`18650` + `TP4056 B-68` + Switch + `MT3608`)

Wire this power chain in exact left-to-right order:

```text
[18650 Cell] ─▶ [TP4056 B-68] ─▶ [Rocker Switch] ─▶ [MT3608 Boost] ─▶ 5.00 V Output
  Red (+)  ────▶ B+                 (+ wire only)      VIN+            VOUT+ ─▶ HW-517 VIN+
  Black (-)────▶ B-   OUT+ ─▶ SW ─▶ MT3608 VIN+        VIN-            VOUT- ─▶ Common GND
                      OUT- ───────▶ MT3608 VIN-
```

1. **Battery → `TP4056`:** Red (`+`) → **`B+`**, Black (`-`) → **`B-`**.
2. **`TP4056` → Rocker Switch → `MT3608`:**
   - `TP4056 OUT+` → Rocker Switch Pin 1
   - Rocker Switch Pin 2 → `MT3608 VIN+`
   - `TP4056 OUT-` → `MT3608 VIN-`
3. **Set `MT3608` Output Voltage FIRST (no load connected):**
   - Switch ON, place multimeter probes on `MT3608 VOUT+` and `VOUT-`, and adjust the small brass screw until it reads **`5.00 V`** *(already verified near `5.09 V`)*.
4. **Standalone Battery Mode (No USB Cable!):**
   - **Unplug the NodeMCU USB cable first.**
   - Connect **`MT3608 VOUT+`** → NodeMCU **`VIN`** (`5V`) + `HW-517 VIN+`.
   - Connect **`MT3608 VOUT-`** → Common **`GND`**.

---

## 4. Quick Wiring Troubleshooting

| Symptom | Most Likely Wiring Cause | Fix |
|---|---|---|
| Code won't upload or NodeMCU resets at boot | Something pulling `D8` HIGH or `D3`/`D4` LOW at boot | Check `HW-478` `-` is on `GND` and `R` is on `D8` via `100 Ω`; leave `D3`/`D4` empty |
| Sensors show `not_connected` | `SDA`/`SCL` swapped or loose `3V3`/`GND` | Confirm `SDA -> D2`, `SCL -> D1`, `VCC -> 3V3` |
| Buzzer just clicks ("tik-tik") | Wrong buzzer mode or loose `D5` wire | Confirm `I/O -> D5`, `VCC -> 3V3`; firmware uses `tone()` (toggle with `'z'` in Serial if needed) |
| Fan won't turn on | Missing common ground between `HW-517 GND` and NodeMCU `GND`, or `MT3608` switched off | Tie `HW-517 GND` and `VIN-` to NodeMCU `GND`; verify `5 V` on `MT3608 VOUT+` |
| NodeMCU Wi-Fi drops / reboots on battery | Battery low (`< 3.7 V`) or USB + `VIN` connected together | Charge 18650 fully (with rocker switch **OFF**) and never plug USB while `VIN` is powered |

---

## 5. Physical Helmet Mounting Plan (Removable Mounts Only)

![SafeHalo Helmet Mounting Diagram](../hardware/diagrams/helmet_mounting_diagram.jpg)

- **Top Crown:** `MPU6050` mounted flat & rigidly with double-sided foam tape.
- **Front Brim:** `BMP280` under visor in open air (away from rear electronics heat & fan airflow); `HW-478` RGB LED on front upper rim.
- **Right Side Rim:** Red `SOS` push button on lower thumb-reach edge; passive buzzer near ear facing outward.
- **Rear Shell:** `NodeMCU + HW-517` on insulated foam pad with Velcro strap; insulated power pod (`18650 + TP4056 + MT3608 + SPST Switch`) below it with accessible USB/switch; **2× 5 V neck fans** symmetrically along the lower rear neck rim facing out/down.
- **No Drilling / No Cutting:** Use double-sided foam tape, Velcro straps, zip-ties, and heat-shrink tubing only.
