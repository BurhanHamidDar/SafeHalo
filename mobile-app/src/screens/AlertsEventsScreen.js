import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, StatusChip } from '../components/StatusCards';
import { THEME } from '../theme';
import { formatUptime, overallStateStyle } from '../utils/format';

function levelBadgeColors(level) {
  if (level === 'emergency') return { bg: THEME.errBg, fg: THEME.errFg };
  if (level === 'caution' || level === 'device_issue') {
    return { bg: THEME.warnBg, fg: THEME.warnFg };
  }
  return { bg: THEME.mutedBg, fg: THEME.mutedFg };
}

export default function AlertsEventsScreen({ telemetry, events }) {
  const alerts = (telemetry && telemetry.alerts) || {};
  const activeAlerts = alerts.active_alerts || [];
  const stateStyle = overallStateStyle(alerts.overall_level);

  return (
    <View>
      <Card
        title="Active Alert Summary"
        subtitle="Current helmet state"
        chipLabel={stateStyle.label}
        chipColors={{ bg: stateStyle.bg, fg: stateStyle.fg }}
      >
        {activeAlerts.length === 0 ? (
          <Text style={styles.okNote}>
            No active emergencies or environmental warnings. Local monitoring continues on helmet.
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
        title="Device Event Timeline"
        subtitle="Stamped by helmet uptime"
        chipLabel={`${events.length} events`}
      >
        {events.length === 0 ? (
          <Text style={styles.emptyText}>No events recorded yet.</Text>
        ) : (
          events.map((ev, idx) => {
            const c = levelBadgeColors(ev.level);
            return (
              <View
                key={`${ev.uptime_seconds}-${ev.code}-${idx}`}
                style={[
                  styles.timelineRow,
                  idx === events.length - 1 && styles.timelineRowLast,
                ]}
              >
                <Text style={styles.timeCol}>{formatUptime(ev.uptime_seconds)}</Text>
                <View style={styles.timelineBody}>
                  <View style={styles.timelineTop}>
                    <StatusChip label={(ev.level || 'info').toUpperCase()} bg={c.bg} fg={c.fg} />
                    <Text style={styles.evCode}>{ev.code || 'event'}</Text>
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
  okNote: { fontSize: 13.5, color: THEME.textMuted, lineHeight: 19 },
  activeAlertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.errSolid,
  },
  activeAlertText: { fontSize: 14, fontWeight: '700', color: THEME.errFg, flex: 1 },
  emptyText: { fontSize: 13, color: THEME.textMuted },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
    borderBottomColor: '#F1F5F9',
    borderBottomWidth: 1,
  },
  timelineRowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  timeCol: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: THEME.textSubtle,
    minWidth: 52,
    paddingTop: 3,
  },
  timelineBody: { flex: 1, gap: 4 },
  timelineTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  evCode: { fontSize: 11.5, color: THEME.textSubtle, fontFamily: 'monospace' },
  evMsg: { fontSize: 13.5, color: THEME.text, lineHeight: 18 },
});
