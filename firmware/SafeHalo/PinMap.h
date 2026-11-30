#ifndef SAFEHALO_PINMAP_H
#define SAFEHALO_PINMAP_H

#include <Arduino.h>

// ============================================================================
// SAFEHALO PIN MAP - NodeMCU 1.0 (ESP-12E Module)
// Central source of truth for GPIO assignments.
// See docs/WIRING_AND_PINMAP.md for electrical safety and boot constraints.
// ============================================================================

// --- VERIFIED I2C BUS (BMP280/BME280, MPU6050, optional MAX30102) ---
static const uint8_t PIN_I2C_SDA = D2; // GPIO4
static const uint8_t PIN_I2C_SCL = D1; // GPIO5

// --- PHASE 2: LOCAL SOS & WARNING INDICATORS ---
// SOS button: PBS-11B 2-pin momentary normally-open between D6 and GND
static const uint8_t PIN_SOS_BUTTON = D6; // GPIO12 (boot-safe, INPUT_PULLUP)

// Active buzzer module: 3-pin (VCC -> 3V3, GND -> GND, I/O -> D5)
static const uint8_t PIN_BUZZER = D5;     // GPIO14 (boot-safe)

// RGB LED module: 4-pin common-cathode (R, G, B, -)
// '-' -> GND; R -> D8, G -> D0 (add 100 ohm resistors if PCB has no SMD resistors)
// Note: D8 (GPIO15) has a 10k pull-down and MUST stay LOW at boot; a common-cathode
// LED to GND keeps D8 LOW at boot and OFF until firmware drives it HIGH.
// B (Blue) is left unconnected so D7 stays reserved for Phase 3 Fan MOSFET control.
static const uint8_t PIN_RGB_RED   = D8;  // GPIO15
static const uint8_t PIN_RGB_GREEN = D0;  // GPIO16 (brief boot pulse harmless on LED)

// --- PHASE 3: FAN MOSFET DRIVER (HW-517 V0.0.1 low-side N-MOSFET) ---
// D7 (GPIO13) is boot-safe; ActuatorManager forces LOW at boot so fans stay OFF.
// Only connect HW-517 + 5V fan after completing docs/POWER_SAFETY_CHECKLIST.md.
static const uint8_t PIN_FAN_CONTROL = D7; // GPIO13 (boot-safe)

#endif // SAFEHALO_PINMAP_H
