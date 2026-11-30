import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, StatusChip } from '../components/StatusCards';
import { THEME } from '../theme';
import { formatUptime, overallStateStyle } from '../utils/format';

function levelBadgeColors(level) {
  if (level === 'emergency') return { bg: THEME.errBg, fg: THEME.errFg, dot: THEME.errSolid };
  if (level === 'caution' || level === 'device_issue' || level === 'anomaly_check') {
    return { bg: THEME.warnBg, fg: THEME.warnFg, dot: THEME.amber };
  }
  return { bg: THEME.mutedBg, fg: THEME.mutedFg, dot: THEME.textSubtle };
}

export default function AlertsEventsScreen({ telemetry, events }) {
  const alerts = (telemetry && telemetry.alerts) || {};
  const activeAlerts = alerts.active_alerts || [];
  const stateStyle = overallStateStyle(alerts.overall_level);

  return (
    <View>
      <Card
        kicker="SAFETY DISPATCH"
        title="Active Helmet Status"
        chipLabel={stateStyle.label}
        chipColors={{ bg: stateStyle.bg, fg: stateStyle.fg, dot: stateStyle.solid }}
        accentColor={stateStyle.solid}
      >
        {activeAlerts.length === 0 ? (
          <Text style={styles.okNote}>
            No active SOS, fall escalation, or heat warnings. Local buzzer and RGB safety
            indicators are standing by.
          </Text>
        ) : (
          activeAlerts.map((msg, idx) => (
            <View key={idx} style={styles.activeAlertItem}>
              <View style={styles.activeDot} />
              <Text style={styles.activeAlertText}>{msg}</Text>
            </View>
          ))
        )}
      </Card>

      <Card
        kicker="RAM CIRCULAR LOG"
        title="Event Timeline"
        subtitle="Stamped by helmet uptime clock"
        chipLabel={`${events.length} logged`}
      >
        {events.length === 0 ? (
          <Text style={styles.emptyText}>No device events recorded yet.</Text>
        ) : (
          events.map((ev, idx) => {
            const c = levelBadgeColors(ev.level);
            const isLast = idx === events.length - 1;
            return (
              <View
                key={`${ev.uptime_seconds}-${ev.code}-${idx}`}
                style={styles.timelineItem}
              >
                <View style={styles.railCol}>
                  <View style={[styles.railDot, { backgroundColor: c.dot }]} />
                  {!isLast ? <View style={styles.railLine} /> : null}
                </View>

                <View style={[styles.timelineBody, isLast && styles.timelineBodyLast]}>
                  <View style={styles.timelineHeader}>
                    <StatusChip label={(ev.level || 'info').toUpperCase()} bg={c.bg} fg={c.fg} />
                    <Text style={styles.evCode}>{ev.code || 'event'}</Text>
                    <Text style={styles.timeBadge}>{formatUptime(ev.uptime_seconds)}</Text>
                  </View>
                  <Text style={styles.evMsg}>{ev.message || ''}</Text>
                </View>
              </View>
            );
          })
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  okNote: { fontSize: 13, color: THEME.textMuted, lineHeight: 19 },
  activeAlertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF5F5',
    borderColor: THEME.errBorder,
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 6,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.errSolid,
  },
  activeAlertText: { fontSize: 13.5, fontWeight: '800', color: THEME.errFg, flex: 1 },
  emptyText: { fontSize: 13, color: THEME.textMuted },
  timelineItem: {
    flexDirection: 'row',
    gap: 10,
  },
  railCol: {
    width: 14,
    alignItems: 'center',
    paddingTop: 6,
  },
  railDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  railLine: {
    flex: 1,
    width: 2,
    backgroundColor: THEME.border,
    marginTop: 4,
  },
  timelineBody: {
    flex: 1,
    paddingBottom: 14,
    marginBottom: 4,
    borderBottomColor: THEME.surfaceRecessed,
    borderBottomWidth: 1,
  },
  timelineBodyLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
    marginBottom: 0,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  evCode: {
    flex: 1,
    fontSize: 11.5,
    color: THEME.textSubtle,
    fontFamily: 'monospace',
  },
  timeBadge: {
    fontFamily: 'monospace',
    fontSize: 11.5,
    fontWeight: '700',
    color: THEME.textMuted,
  },
  evMsg: { fontSize: 13.5, color: THEME.text, lineHeight: 18.5, fontWeight: '500' },
});
