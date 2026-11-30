import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card, StatusChip, ThermalGaugeBar } from '../components/StatusCards';
import { THEME } from '../theme';
import {
  fmtNum,
  formatStatusLabel,
  formatUptime,
  ledColorForState,
  overallStateStyle,
} from '../utils/format';

const SITE_HERO = require('../../assets/site-hero.jpg');
const HELMET_UNIT = require('../../assets/helmet-unit.jpg');

export default function OverviewScreen({
  unit,
  telemetry,
  events,
  errorMsg,
  onOpenAlerts,
  onOpenTelemetry,
}) {
  const dev = (telemetry && telemetry.device) || {};
  const alerts = (telemetry && telemetry.alerts) || {};
  const sensors = (telemetry && telemetry.sensors) || {};
  const bme = sensors.bme280 || {};
  const mpu = sensors.mpu6050 || {};
  const mx = sensors.max30102 || {};
  const act = (telemetry && telemetry.actuators) || {};
  const settings = (telemetry && telemetry.settings) || {};

  const badge = overallStateStyle(alerts.overall_level);
  const activeAlerts = alerts.active_alerts || [];
  const fansOn = !!(act.fan_1_on || act.fan_2_on);
  const threshC =
    typeof settings.caution_temp_c === 'number' ? settings.caution_temp_c : 35.0;
  const latestEvent = events.length > 0 ? events[0] : null;
  const ledColor = ledColorForState(act.led_state);

  return (
    <View>
      <ImageBackground
        source={SITE_HERO}
        style={styles.heroCard}
        imageStyle={styles.heroBg}
        resizeMode="cover"
      >
        <View style={styles.heroOverlay}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroInfo}>
              <Text style={styles.unitTag}>
                {unit.id.toUpperCase()} • {unit.zone.toUpperCase()}
              </Text>
              <Text style={styles.workerName}>{unit.assignee}</Text>

              <View style={styles.beaconRow}>
                <View
                  style={[
                    styles.statePill,
                    { backgroundColor: badge.bg, borderColor: badge.border },
                  ]}
                >
                  <View style={[styles.stateDot, { backgroundColor: badge.solid }]} />
                  <Text style={[styles.statePillText, { color: badge.fg }]}>
                    {badge.label}
                  </Text>
                </View>

                <View style={styles.ledPill}>
                  <View style={[styles.ledDot, { backgroundColor: ledColor }]} />
                  <Text style={styles.ledText}>
                    LED: {formatStatusLabel(act.led_state || 'off')}
                  </Text>
                </View>
              </View>

              <Text style={styles.heroMeta}>
                Uptime {formatUptime(dev.uptime_seconds)} • FW {dev.firmware_version || '--'}
              </Text>
            </View>

            <View style={styles.helmetBezel}>
              <Image source={HELMET_UNIT} style={styles.helmetImg} resizeMode="cover" />
            </View>
          </View>

          <View style={styles.heroStatusStrip}>
            <Text style={styles.heroStatusText}>
              {errorMsg
                ? `Link error: ${errorMsg}`
                : !telemetry
                  ? 'Waiting for live telemetry packet from helmet...'
                  : activeAlerts.length > 0
                    ? activeAlerts.join(' | ')
                    : 'All connected helmet sensors and local safety alarms operational.'}
            </Text>
          </View>
        </View>
      </ImageBackground>

      <Card
        kicker="THERMAL & COOLING"
        title="Ambient Microclimate"
        chipLabel={fansOn ? 'FANS ACTIVE' : 'FANS STANDBY'}
        chipColors={
          fansOn
            ? { bg: THEME.orangeSoft, fg: THEME.amber, dot: THEME.amber }
            : { bg: THEME.mutedBg, fg: THEME.mutedFg, dot: THEME.textSubtle }
        }
        accentColor={alerts.env_caution_active ? THEME.amber : THEME.okSolid}
      >
        <View style={styles.thermalTop}>
          <View>
            <Text style={styles.bigTemp}>{fmtNum(bme.temperature_c, 1, '°C')}</Text>
            <Text style={styles.subMetric}>
              {bme.sensor_model === 'BMP280'
                ? `${fmtNum(bme.pressure_hpa, 0, 'hPa')} • Humidity unavailable (BMP280)`
                : `${fmtNum(bme.humidity_percent, 0, '% RH')} • ${fmtNum(bme.pressure_hpa, 0, 'hPa')}`}
            </Text>
          </View>
        </View>
        <ThermalGaugeBar tempC={bme.temperature_c} thresholdC={threshC} />
      </Card>

      <View style={styles.dualRow}>
        <View style={styles.halfCard}>
          <Text style={styles.halfKicker}>MOTION (MPU6050)</Text>
          <Text style={styles.halfBigVal} numberOfLines={1}>
            {formatStatusLabel(mpu.motion_state)}
          </Text>
          <Text style={styles.halfSub}>|a| {fmtNum(mpu.accel_magnitude_g, 2, 'g')}</Text>
          <Text style={styles.halfFoot}>
            Fall check: {formatStatusLabel(mpu.fall_state || 'idle')}
          </Text>
        </View>

        <View style={styles.halfCard}>
          <Text style={styles.halfKicker}>BIOMETRICS (OPT.)</Text>
          <Text style={styles.halfBigVal} numberOfLines={1}>
            {mx.measurement_valid ? `${mx.heart_rate_bpm} bpm` : 'Unavailable'}
          </Text>
          <Text style={styles.halfSub}>
            SpO2: {mx.measurement_valid ? fmtNum(mx.spo2_percent, 0, '%') : 'Unavailable'}
          </Text>
          <Text style={styles.halfFoot}>
            {mx.status === 'not_connected'
              ? 'MAX30102 not wired'
              : formatStatusLabel(mx.signal_quality || mx.status)}
          </Text>
        </View>
      </View>

      <Card
        kicker="EVENT LEDGER"
        title="Latest Helmet Activity"
        chipLabel={latestEvent ? formatUptime(latestEvent.uptime_seconds) : 'No Events'}
      >
        {latestEvent ? (
          <View style={styles.latestRow}>
            <StatusChip
              label={(latestEvent.level || 'info').toUpperCase()}
              bg={
                latestEvent.level === 'emergency'
                  ? THEME.errBg
                  : latestEvent.level === 'caution'
                    ? THEME.warnBg
                    : THEME.mutedBg
              }
              fg={
                latestEvent.level === 'emergency'
                  ? THEME.errFg
                  : latestEvent.level === 'caution'
                    ? THEME.warnFg
                    : THEME.mutedFg
              }
            />
            <Text style={styles.latestMsg}>{latestEvent.message || latestEvent.code}</Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>No device events recorded yet.</Text>
        )}

        <View style={styles.quickLinks}>
          <Pressable style={styles.linkBtnDark} onPress={onOpenTelemetry}>
            <Text style={styles.linkBtnDarkText}>Inspect Raw Sensors</Text>
          </Pressable>
          <Pressable style={styles.linkBtnLight} onPress={onOpenAlerts}>
            <Text style={styles.linkBtnLightText}>Timeline ({events.length})</Text>
          </Pressable>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    backgroundColor: THEME.dark,
  },
  heroBg: { opacity: 0.32 },
  heroOverlay: {
    backgroundColor: 'rgba(13, 15, 18, 0.8)',
    padding: 15,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  heroInfo: { flex: 1 },
  unitTag: {
    color: THEME.amberBright,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  workerName: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 8,
  },
  beaconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
    borderWidth: 1,
  },
  stateDot: { width: 7, height: 7, borderRadius: 3.5 },
  statePillText: { fontSize: 12.5, fontWeight: '900', letterSpacing: 0.5 },
  ledPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.darkElevated,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ledDot: { width: 7, height: 7, borderRadius: 3.5 },
  ledText: { color: '#CBD5E1', fontSize: 11, fontWeight: '700' },
  heroMeta: {
    color: '#94A3B8',
    fontSize: 11.5,
    fontFamily: 'monospace',
    fontVariant: ['tabular-nums'],
  },
  helmetBezel: {
    padding: 3,
    borderRadius: 9,
    backgroundColor: THEME.darkElevated,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
  },
  helmetImg: { width: 78, height: 78, borderRadius: 6 },
  heroStatusStrip: {
    marginTop: 12,
    paddingTop: 10,
    borderTopColor: THEME.darkBorder,
    borderTopWidth: 1,
  },
  heroStatusText: { color: '#E2E8F0', fontSize: 12.5, lineHeight: 17.5 },
  thermalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  bigTemp: {
    fontSize: 28,
    fontWeight: '900',
    color: THEME.text,
    fontVariant: ['tabular-nums'],
  },
  subMetric: { fontSize: 12.5, color: THEME.textMuted, marginTop: 2 },
  dualRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  halfCard: {
    flex: 1,
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 13,
  },
  halfKicker: {
    fontSize: 10,
    fontWeight: '800',
    color: THEME.amber,
    letterSpacing: 0.9,
    marginBottom: 5,
  },
  halfBigVal: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME.text,
    fontVariant: ['tabular-nums'],
  },
  halfSub: {
    fontSize: 12.5,
    color: THEME.textMuted,
    marginTop: 3,
    fontFamily: 'monospace',
  },
  halfFoot: {
    fontSize: 11,
    color: THEME.textSubtle,
    marginTop: 6,
  },
  latestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  latestMsg: { flex: 1, fontSize: 13.5, color: THEME.text, fontWeight: '500' },
  emptyText: { fontSize: 13, color: THEME.textMuted, marginBottom: 12 },
  quickLinks: { flexDirection: 'row', gap: 8 },
  linkBtnDark: {
    flex: 1.15,
    backgroundColor: THEME.dark,
    borderRadius: 7,
    paddingVertical: 10,
    alignItems: 'center',
  },
  linkBtnDarkText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  linkBtnLight: {
    flex: 1,
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.borderStrong,
    borderWidth: 1,
    borderRadius: 7,
    paddingVertical: 10,
    alignItems: 'center',
  },
  linkBtnLightText: { color: THEME.text, fontSize: 12.5, fontWeight: '700' },
});
