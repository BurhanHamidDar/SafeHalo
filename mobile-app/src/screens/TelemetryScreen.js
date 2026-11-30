import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, KeyValueRow } from '../components/StatusCards';
import { THEME } from '../theme';
import {
  chipColorsForStatus,
  fmtNum,
  formatStatusLabel,
} from '../utils/format';

export default function TelemetryScreen({ telemetry }) {
  const sensors = (telemetry && telemetry.sensors) || {};
  const bme = sensors.bme280 || {};
  const mpu = sensors.mpu6050 || {};
  const mx = sensors.max30102 || {};

  return (
    <View>
      <Card
        title="Environmental Sensor"
        subtitle="I2C 0x76 / 0x77"
        chipLabel={formatStatusLabel(bme.status)}
        chipColors={chipColorsForStatus(bme.status)}
      >
        <KeyValueRow
          label="Detected Module"
          value={bme.sensor_model && bme.sensor_model !== 'none' ? bme.sensor_model : 'Not detected'}
          bold
        />
        <KeyValueRow
          label="Ambient Temperature"
          value={fmtNum(bme.temperature_c, 2, '°C')}
          bold
        />
        <KeyValueRow
          label="Relative Humidity"
          value={
            bme.sensor_model === 'BMP280'
              ? 'Unavailable (BMP280)'
              : fmtNum(bme.humidity_percent, 1, '%')
          }
        />
        <KeyValueRow
          label="Barometric Pressure"
          value={fmtNum(bme.pressure_hpa, 2, 'hPa')}
        />
        <KeyValueRow
          label="Reading Age"
          value={
            bme.updated_ms_ago !== null && bme.updated_ms_ago !== undefined
              ? `${(bme.updated_ms_ago / 1000).toFixed(1)} s ago`
              : 'Unavailable'
          }
          last
        />
        <Text style={styles.note}>
          Ambient air reading only — not core body temperature or WBGT.
        </Text>
      </Card>

      <Card
        title="Motion & Posture (MPU6050)"
        subtitle="I2C 0x68 (±2g / ±250 dps)"
        chipLabel={formatStatusLabel(mpu.status)}
        chipColors={chipColorsForStatus(mpu.status)}
      >
        <KeyValueRow
          label="Motion State"
          value={formatStatusLabel(mpu.motion_state)}
          bold
        />
        <KeyValueRow
          label="Anomaly Heuristic"
          value={formatStatusLabel(mpu.fall_state || 'idle')}
          bold
        />
        <KeyValueRow
          label="Accel Magnitude"
          value={fmtNum(mpu.accel_magnitude_g, 3, 'g')}
        />
        <KeyValueRow
          label="Accel (X, Y, Z)"
          mono
          value={
            mpu.accel_x_g !== null && mpu.accel_x_g !== undefined
              ? `${mpu.accel_x_g.toFixed(2)}, ${mpu.accel_y_g.toFixed(2)}, ${mpu.accel_z_g.toFixed(2)} g`
              : 'Unavailable'
          }
        />
        <KeyValueRow
          label="Gyro (X, Y, Z)"
          mono
          value={
            mpu.gyro_x_dps !== null && mpu.gyro_x_dps !== undefined
              ? `${mpu.gyro_x_dps.toFixed(1)}, ${mpu.gyro_y_dps.toFixed(1)}, ${mpu.gyro_z_dps.toFixed(1)} dps`
              : 'Unavailable'
          }
        />
        <KeyValueRow
          label="Gyro Calibration"
          value={mpu.calibrated ? 'Calibrated' : 'Uncalibrated'}
          last
        />
        <Text style={styles.note}>
          Movement anomaly heuristic requires sudden motion + tilt + stillness; verify any alert
          with the worker.
        </Text>
      </Card>

      <Card
        title="Biometrics (MAX30102)"
        subtitle="Optional optical sensor"
        chipLabel={formatStatusLabel(mx.status)}
        chipColors={chipColorsForStatus(mx.status)}
      >
        <KeyValueRow
          label="Module State"
          bold
          value={
            mx.status === 'not_connected'
              ? 'Not connected (optional)'
              : formatStatusLabel(mx.signal_quality || mx.status)
          }
        />
        <KeyValueRow
          label="Skin Contact"
          value={
            mx.status === 'not_connected'
              ? 'Unavailable'
              : mx.contact_detected
                ? 'Detected'
                : 'No contact'
          }
        />
        <KeyValueRow
          label="Pulse Rate"
          bold
          value={mx.measurement_valid ? fmtNum(mx.heart_rate_bpm, 0, 'bpm') : 'Unavailable'}
        />
        <KeyValueRow
          label="SpO2 Estimate"
          bold
          value={mx.measurement_valid ? fmtNum(mx.spo2_percent, 0, '%') : 'Unavailable'}
          last
        />
        <Text style={styles.note}>
          Optional module. Non-clinical prototype estimate only when steady skin contact is present.
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    marginTop: 10,
    fontSize: 12,
    color: THEME.textSubtle,
    lineHeight: 17,
  },
});
