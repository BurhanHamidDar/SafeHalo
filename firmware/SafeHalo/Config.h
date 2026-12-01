#ifndef SAFEHALO_CONFIG_H
#define SAFEHALO_CONFIG_H

#include <Arduino.h>

// Device identity and firmware metadata
#define SAFEHALO_DEVICE_NAME       "SafeHalo"
#define SAFEHALO_FIRMWARE_VERSION  "1.0.0"
#define SAFEHALO_SERIAL_BAUD       115200
#define SAFEHALO_HTTP_PORT         80
#define SAFEHALO_AP_CHANNEL        6
#define SAFEHALO_AP_MAX_CONN       4

// Firebase Realtime Database REST sync intervals (only used when STA + URL configured)
#define FIREBASE_SYNC_INTERVAL_MS  1000UL
#define FIREBASE_CMD_POLL_CYCLES   3
#define FIREBASE_HTTP_TIMEOUT_MS   3500U

// I2C configuration (matching verified baseline)
#define SAFEHALO_I2C_CLOCK_HZ      100000UL

// Non-blocking sampling and reporting intervals (milliseconds)
#define BME280_SAMPLE_INTERVAL_MS  1000UL
#define MPU6050_SAMPLE_INTERVAL_MS 50UL
#define MAX30102_POLL_INTERVAL_MS  20UL
#define SERIAL_REPORT_INTERVAL_MS  1000UL

// Sensor health / staleness thresholds
#define SENSOR_STALE_TIMEOUT_MS       6000UL
#define SENSOR_MAX_CONSECUTIVE_ERRORS 3

// MPU6050 fixed full-scale configuration (matches verified baseline)
// AFS_SEL = 0 (+/- 2g -> 16384 LSB/g), FS_SEL = 0 (+/- 250 deg/s -> 131 LSB/(deg/s))
#define MPU6050_ACCEL_LSB_PER_G    16384.0f
#define MPU6050_GYRO_LSB_PER_DPS   131.0f

// MPU6050 stationary gyro bias calibration settings
#define MPU6050_CAL_SAMPLES        40
#define MPU6050_CAL_INTERVAL_MS    25UL
#define MPU6050_CAL_MAX_GYRO_DPS   15.0f
#define MPU6050_CAL_MIN_ACCEL_G    0.80f
#define MPU6050_CAL_MAX_ACCEL_G    1.20f

// Basic motion state thresholds (accounts for ~1.08g sensor resting offset + head micro-sway)
#define MPU6050_STATIONARY_ACCEL_DELTA_G 0.18f
#define MPU6050_STATIONARY_GYRO_DPS      12.0f

// MAX30102 optional sensor settings
#define MAX30102_I2C_ADDRESS            0x57
#define MAX30102_IR_CONTACT_THRESHOLD   50000UL
#define MAX30102_HR_MIN_BPM             35
#define MAX30102_HR_MAX_BPM             220
#define MAX30102_SPO2_MIN_PCT           70
#define MAX30102_SPO2_MAX_PCT           100

// Provisional environmental demonstration thresholds (NOT medical or occupational limits)
#define DEMO_CAUTION_TEMP_C          35.0f
#define DEMO_CAUTION_TEMP_MIN_C      20.0f
#define DEMO_CAUTION_TEMP_MAX_C      50.0f
#define DEMO_CAUTION_TEMP_HYST_C     2.0f
#define DEMO_CAUTION_HUMIDITY_PCT    80.0f
#define DEMO_CAUTION_HUMIDITY_HYST   5.0f
#define DEMO_CAUTION_PERSIST_MS      4000UL

// Prototype possible-fall / movement anomaly heuristic (tuned for safe human simulation)
#define FALL_IMPACT_HIGH_G           1.28f
#define FALL_FREEFALL_LOW_G          0.72f
#define FALL_IMPACT_GYRO_DPS         65.0f
#define FALL_IMPACT_ACCEL_DELTA_G    0.12f
#define FALL_MIN_TILT_COS            0.86f   // ~30 deg change vs pre-impact posture
#define FALL_SETTLE_MS               800UL   // short settle before checking stillness
#define FALL_STILL_CONFIRM_MS        2000UL  // stationary period after sudden movement
#define FALL_STILL_GLITCH_MS         300UL   // tolerate brief breathing/twitch while lying still
#define FALL_WAKE_CHECK_MS           6000UL  // local buzzer warning before escalating to app
#define FALL_WAKE_MOVE_CANCEL_MS     1000UL  // sustained movement clears Stage 1 check-in
#define FALL_COOLDOWN_MS             8000UL  // cooldown after clear/acknowledge

// Phase 2 SOS & local actuator settings
#define SOS_DEBOUNCE_MS              50UL
#define SOS_ACK_HOLD_MS              2000UL

// 3-pin (GND, I/O, VCC) buzzer module settings:
// Hardware observation ("tik tik" under DC) + sketch_nov27a confirmed passive buzzer.
// tone() drives a square wave on I/O; keep DC polarity toggle via 'z' if swapped later.
#define BUZZER_DEFAULT_USE_TONE      true
#define BUZZER_DEFAULT_ACTIVE_LOW    true
#define BUZZER_TONE_SIREN_LOW_HZ     480U
#define BUZZER_TONE_SIREN_HIGH_HZ    1080U
#define BUZZER_TONE_SOS_HZ           780U
#define BUZZER_TONE_CAUTION_HZ       620U
#define BUZZER_TONE_ISSUE_HZ         520U
#define RGB_ACTIVE_HIGH              true   // HW-478 4-pin B, R, G, - (common cathode)

#endif // SAFEHALO_CONFIG_H
