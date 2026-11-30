import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AxisReadoutGrid,
  Card,
  KeyValueRow,
  ThermalGaugeBar,
} from '../components/StatusCards';
import { THEME } from '../theme';
import {
  chipColorsForStatus,
  fmtNum,
  formatStatusLabel,
} from '../utils/format';

export default function TelemetryScreen({ telemetry }) {
  const sensors = (telemetry && telemetry.sensors) || {};
  const settings = (telemetry && telemetry.settings) || {};
  const bme = sensors.bme280 || {};
  const mpu = sensors.mpu6050 || {};
  const mx = sensors.max30102 || {};
  const threshC =
    typeof settings.caution_temp_c === 'number' ? settings.caution_temp_c : 35.0;

  return (
    <View>
      <Card
        kicker="I2C 0x76 / 0x77"
        title="Environmental Telemetry"
        subtitle={
          bme.sensor_model && bme.sensor_model !== 'none'
            ? `Active chip: ${bme.sensor_model}`
            : 'Searching I2C bus'
        }
        chipLabel={formatStatusLabel(bme.status)}
        chipColors={chipColorsForStatus(bme.status)}
      >
        <KeyValueRow
          label="Ambient Temperature"
          value={fmtNum(bme.temperature_c, 2, '°C')}
          bold
        />
        <ThermalGaugeBar tempC={bme.temperature_c} thresholdC={threshC} />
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
          label="Sample Freshness"
          value={
            bme.updated_ms_ago !== null && bme.updated_ms_ago !== undefined
              ? `${(bme.updated_ms_ago / 1000).toFixed(1)} s ago`
              : 'Unavailable'
          }
          last
        />
        <Text style={styles.note}>
          Measures ambient helmet-exterior air only — not core body temperature or WBGT.
        </Text>
      </Card>

      <Card
        kicker="I2C 0x68 • ±2G / ±250 DPS"
        title="Motion & Fall Heuristic (MPU6050)"
        chipLabel={formatStatusLabel(mpu.status)}
        chipColors={chipColorsForStatus(mpu.status)}
      >
        <View style={styles.stateStrip}>
          <View style={styles.stateCell}>
            <Text style={styles.stateLabel}>MOTION</Text>
            <Text style={styles.stateVal}>{formatStatusLabel(mpu.motion_state)}</Text>
          </View>
          <View style={styles.stateDivider} />
          <View style={styles.stateCell}>
            <Text style={styles.stateLabel}>MAGNITUDE |A|</Text>
            <Text style={styles.stateVal}>{fmtNum(mpu.accel_magnitude_g, 3, 'g')}</Text>
          </View>
          <View style={styles.stateDivider} />
          <View style={styles.stateCell}>
            <Text style={styles.stateLabel}>GYRO CAL</Text>
            <Text style={styles.stateVal}>{mpu.calibrated ? 'Calibrated' : 'Pending'}</Text>
          </View>
        </View>

        <AxisReadoutGrid
          title="Accelerometer Axes"
          unit="g"
          x={mpu.accel_x_g}
          y={mpu.accel_y_g}
          z={mpu.accel_z_g}
          decimals={2}
        />

        <AxisReadoutGrid
          title="Gyroscope Axes"
          unit="deg/s"
          x={mpu.gyro_x_dps}
          y={mpu.gyro_y_dps}
          z={mpu.gyro_z_dps}
          decimals={1}
        />

        <KeyValueRow
          label="2-Stage Heuristic State"
          value={formatStatusLabel(mpu.fall_state || 'idle')}
          bold
          last
        />
        <Text style={styles.note}>
          Detects sudden motion + posture tilt + stillness before raising a supervisor alert;
          always verify directly with the worker.
        </Text>
      </Card>

      <Card
        kicker="OPTIONAL OPTICAL MODULE (0x57)"
        title="Biometrics (MAX30102)"
        chipLabel={formatStatusLabel(mx.status)}
        chipColors={chipColorsForStatus(mx.status)}
      >
        <KeyValueRow
          label="Detection State"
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
          label="Pulse Estimate"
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
          Optional sensor slot. Helmet safety monitoring continues normally when detached.
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  stateStrip: {
    flexDirection: 'row',
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 7,
    paddingVertical: 9,
    paddingHorizontal: 8,
    marginBottom: 10,
  },
  stateCell: { flex: 1, alignItems: 'center' },
  stateDivider: { width: 1, backgroundColor: THEME.border },
  stateLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: THEME.textSubtle,
    letterSpacing: 0.7,
  },
  stateVal: {
    fontSize: 12.5,
    fontWeight: '800',
    color: THEME.text,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  note: {
    marginTop: 10,
    fontSize: 12,
    color: THEME.textSubtle,
    lineHeight: 17,
  },
});
