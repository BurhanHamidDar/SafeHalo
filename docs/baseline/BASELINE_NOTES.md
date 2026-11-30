# SafeHalo Baseline Sketch Backup Notes

**Backed up:** 2026-11-29  
**Purpose:** Preserve known-working and prior test Arduino sketches before modular refactoring (PRD Section 0 & Section 17).

## Recovered Sketches

1. **`sketch_nov29a_integrated_bme280_mpu6050.ino`** *(Primary Working Baseline)*
   - **Original path:** `C:\Users\Burhan\AppData\Local\Temp\.arduinoIDE-unsaved20261029-2376-1uba62t.2nza\sketch_nov29a\sketch_nov29a.ino`
   - **Original modified timestamp:** `2026-11-29 20:11:55` (4,861 bytes)
   - **Summary:** NodeMCU ESP8266 integrated test for BME280 (`Adafruit_BME280` at `0x76`/`0x77`) and MPU6050 (direct `Wire` registers at `0x68`/`0x69`, ±2 g, ±250 deg/s, `Wire.begin(D2, D1)` at `100000` Hz, `Serial.begin(115200)`).

2. **`sketch_nov28a_mpu6050_test.ino`**
   - **Original path:** `C:\Users\Burhan\AppData\Local\Temp\.arduinoIDE-unsaved20261028-10056-uw4j6d.6w8sh\sketch_nov28a\sketch_nov28a.ino`
   - **Original modified timestamp:** `2026-11-28 18:38:11` (2,842 bytes)
   - **Summary:** Standalone MPU6050 test reading `WHO_AM_I` (`0x75`), raw accel/temp/gyro, and printing physical values over `Serial` at 115200 baud.

3. **`sketch_nov27a_buzzer_d5.ino`**
   - **Original path:** `C:\Users\Burhan\AppData\Local\Temp\.arduinoIDE-unsaved20261027-8864-1b2pam.n1yus\sketch_nov27a\sketch_nov27a.ino`
   - **Original modified timestamp:** `2026-11-27 20:29:48` (299 bytes)
   - **Summary:** Continuous `tone(BUZZER_PIN, 5000)` test on `D5` (GPIO14). Note: pinout/active-polarity of the actual buzzer module still requires hardware audit before final SafeHalo integration.

4. **`sketch_nov10a_buzzer_d2.ino`**
   - **Original path:** `C:\Users\Burhan\Documents\Arduino\sketch_nov10a\sketch_nov10a.ino`
   - **Original modified timestamp:** `2026-11-10 21:26:20` (254 bytes)
   - **Summary:** Early buzzer tone test on `D2` (GPIO4). **Do not reuse `D2` for buzzer**—`D2` is now assigned to I²C `SDA`.
