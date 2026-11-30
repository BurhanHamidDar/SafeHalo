import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card, KpiTile, StatusChip } from '../components/StatusCards';
import { THEME } from '../theme';
import {
  fmtNum,
  formatStatusLabel,
  formatUptime,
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
  const latestEvent = events.length > 0 ? events[0] : null;

  return (
    <View>
      <ImageBackground
        source={SITE_HERO}
        style={styles.heroCard}
        imageStyle={styles.heroBgImage}
        resizeMode="cover"
      >
        <View style={styles.heroOverlay}>
          <View style={styles.heroRow}>
            <View style={styles.heroInfo}>
              <Text style={styles.unitTag}>
                {unit.name.toUpperCase()} • {unit.assignee.toUpperCase()}
              </Text>
              <View
                style={[
                  styles.statePill,
                  { backgroundColor: badge.bg, borderColor: badge.border },
                ]}
              >
                <Text style={[styles.statePillText, { color: badge.fg }]}>
                  {badge.label}
                </Text>
              </View>
              <Text style={styles.heroMeta}>
                {unit.zone} • Uptime {formatUptime(dev.uptime_seconds)} • FW {dev.firmware_version || '--'}
              </Text>
            </View>
            <Image source={HELMET_UNIT} style={styles.helmetImage} resizeMode="cover" />
          </View>

          <View style={styles.heroAlertBox}>
            <Text style={styles.heroAlertText}>
              {errorMsg
                ? `Link issue: ${errorMsg}`
                : !telemetry
                  ? 'Waiting for telemetry packet...'
                  : activeAlerts.length > 0
                    ? activeAlerts.join(' | ')
                    : 'All connected helmet subsystems operating normally.'}
            </Text>
          </View>
        </View>
      </ImageBackground>

      <View style={styles.kpiGrid}>
        <KpiTile
          label="Ambient Temp"
          value={fmtNum(bme.temperature_c, 1, '°C')}
          sublabel={
            bme.sensor_model === 'BMP280'
              ? `${fmtNum(bme.pressure_hpa, 0, 'hPa')} • No humidity`
              : fmtNum(bme.humidity_percent, 0, '% RH')
          }
          accent={alerts.env_caution_active ? THEME.amberBright : THEME.okFg}
        />
        <KpiTile
          label="Motion"
          value={formatStatusLabel(mpu.motion_state)}
          sublabel={`|a| ${fmtNum(mpu.accel_magnitude_g, 2, 'g')}`}
          accent={
            alerts.possible_fall_active || alerts.fall_wake_check_active
              ? THEME.errSolid
              : THEME.dark
          }
        />
        <KpiTile
          label="Cooling Fans"
          value={fansOn ? 'ON (Auto)' : 'Standby'}
          sublabel={`Trigger >= ${
            typeof settings.caution_temp_c === 'number'
              ? settings.caution_temp_c.toFixed(1)
              : '35.0'
          } °C`}
          accent={fansOn ? THEME.amberBright : THEME.textSubtle}
        />
        <KpiTile
          label="Pulse / SpO2"
          value={mx.measurement_valid ? `${mx.heart_rate_bpm} bpm` : 'Optional'}
          sublabel={
            mx.status === 'not_connected'
              ? 'MAX30102 not connected'
              : formatStatusLabel(mx.signal_quality || mx.status)
          }
          accent={THEME.textSubtle}
        />
      </View>

      <Card
        title="Latest Activity"
        subtitle="Device uptime log"
        chipLabel={latestEvent ? formatUptime(latestEvent.uptime_seconds) : 'Empty'}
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
          <Text style={styles.emptyText}>No events received yet.</Text>
        )}
        <View style={styles.quickLinks}>
          <Pressable style={styles.linkBtn} onPress={onOpenTelemetry}>
            <Text style={styles.linkBtnText}>Inspect Raw Sensors</Text>
          </Pressable>
          <Pressable style={styles.linkBtn} onPress={onOpenAlerts}>
            <Text style={styles.linkBtnText}>Full Event Log ({events.length})</Text>
          </Pressable>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    backgroundColor: THEME.dark,
  },
  heroBgImage: { opacity: 0.42 },
  heroOverlay: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    padding: 16,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  heroInfo: { flex: 1, alignItems: 'flex-start' },
  unitTag: {
    color: THEME.amberBright,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  statePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 8,
  },
  statePillText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  heroMeta: {
    color: '#CBD5E1',
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
  },
  helmetImage: {
    width: 86,
    height: 86,
    borderRadius: 12,
    borderColor: '#334155',
    borderWidth: 1,
  },
  heroAlertBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopColor: 'rgba(148, 163, 184, 0.25)',
    borderTopWidth: 1,
  },
  heroAlertText: {
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 18,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  latestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  latestMsg: {
    flex: 1,
    fontSize: 13.5,
    color: THEME.text,
  },
  emptyText: {
    fontSize: 13,
    color: THEME.textMuted,
    marginBottom: 10,
  },
  quickLinks: {
    flexDirection: 'row',
    gap: 8,
  },
  linkBtn: {
    flex: 1,
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  linkBtnText: {
    color: THEME.text,
    fontSize: 12.5,
    fontWeight: '700',
  },
});
