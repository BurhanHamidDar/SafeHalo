import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusChip } from '../components/StatusCards';
import { THEME } from '../theme';
import {
  fmtNum,
  formatStatusLabel,
  formatUptime,
  overallStateStyle,
} from '../utils/format';

const HELMET_UNIT = require('../../assets/helmet-unit.jpg');

export default function FleetScreen({
  units,
  telemetryByUnit,
  staleByUnit,
  onSelectUnit,
  onAddUnit,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newId, setNewId] = useState('unit02');
  const [newName, setNewName] = useState('Helmet 02');
  const [newAssignee, setNewAssignee] = useState('Worker / Role Label');
  const [newZone, setNewZone] = useState('Zone B');
  const [formErr, setFormErr] = useState('');

  let onlineCount = 0;
  let alertCount = 0;
  units.forEach((u) => {
    const data = telemetryByUnit[u.id] && telemetryByUnit[u.id].status;
    const stale = !!staleByUnit[u.id];
    if (data && !stale) onlineCount += 1;
    const al = (data && data.alerts) || {};
    if (al.sos_active || al.possible_fall_active || al.env_caution_active || al.fall_wake_check_active) {
      alertCount += 1;
    }
  });

  const handleCreateUnit = () => {
    const cleanId = newId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const cleanName = newName.trim();
    if (!cleanId || !cleanName) {
      setFormErr('Enter a valid Unit ID (e.g. unit02) and Helmet Name.');
      return;
    }
    if (units.some((u) => u.id === cleanId)) {
      setFormErr(`Unit "${cleanId}" already exists in fleet.`);
      return;
    }
    setFormErr('');
    onAddUnit({
      id: cleanId,
      name: cleanName,
      assignee: newAssignee.trim() || 'Unassigned',
      zone: newZone.trim() || 'Site',
      localBaseUrl: 'http://192.168.4.1',
    });
    setShowAddForm(false);
    setNewId(`unit0${units.length + 2}`);
    setNewName(`Helmet 0${units.length + 2}`);
  };

  return (
    <View>
      <View style={styles.summaryStrip}>
        <View style={styles.summaryCell}>
          <Text style={styles.summaryLabel}>HELMETS</Text>
          <Text style={styles.summaryNum}>{units.length}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCell}>
          <Text style={styles.summaryLabel}>ONLINE</Text>
          <Text style={[styles.summaryNum, { color: THEME.okFg }]}>{onlineCount}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCell}>
          <Text style={styles.summaryLabel}>ACTIVE ALERTS</Text>
          <Text
            style={[
              styles.summaryNum,
              { color: alertCount > 0 ? THEME.errSolid : THEME.text },
            ]}
          >
            {alertCount}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Assigned Helmet Units</Text>
        <Pressable
          style={styles.addBtn}
          onPress={() => setShowAddForm((s) => !s)}
        >
          <Text style={styles.addBtnText}>
            {showAddForm ? 'Cancel' : '+ Assign Helmet'}
          </Text>
        </Pressable>
      </View>

      {showAddForm ? (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Register New Helmet Unit</Text>
          <Text style={styles.formHint}>
            Matches the device path `/safehalo/&lt;unitId&gt;` in Firebase RTDB. Unbuilt units show
            honestly as Offline until powered on.
          </Text>
          <Text style={styles.inputLabel}>Unit ID (Firebase node)</Text>
          <TextInput
            style={styles.input}
            value={newId}
            onChangeText={setNewId}
            autoCapitalize="none"
            placeholder="unit02"
          />
          <Text style={styles.inputLabel}>Helmet Name</Text>
          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            placeholder="Helmet 02"
          />
          <Text style={styles.inputLabel}>Assigned Worker / Role</Text>
          <TextInput
            style={styles.input}
            value={newAssignee}
            onChangeText={setNewAssignee}
            placeholder="e.g. Worker B / Site Lead"
          />
          <Text style={styles.inputLabel}>Work Zone</Text>
          <TextInput
            style={styles.input}
            value={newZone}
            onChangeText={setNewZone}
            placeholder="Zone B"
          />
          {formErr ? <Text style={styles.errText}>{formErr}</Text> : null}
          <Pressable style={styles.saveBtn} onPress={handleCreateUnit}>
            <Text style={styles.saveBtnText}>Add Helmet to Fleet</Text>
          </Pressable>
        </View>
      ) : null}

      {units.map((unit) => {
        const entry = telemetryByUnit[unit.id];
        const status = entry && entry.status;
        const stale = !!staleByUnit[unit.id];
        const alerts = (status && status.alerts) || {};
        const sensors = (status && status.sensors) || {};
        const bme = sensors.bme280 || {};
        const mpu = sensors.mpu6050 || {};
        const dev = (status && status.device) || {};
        const hasEmergency = !!(alerts.sos_active || alerts.possible_fall_active);
        const stateInfo = !status
          ? { bg: THEME.mutedBg, fg: THEME.mutedFg, label: 'OFFLINE' }
          : stale
            ? { bg: THEME.warnBg, fg: THEME.warnFg, label: 'STALE' }
            : overallStateStyle(alerts.overall_level);

        return (
          <Pressable
            key={unit.id}
            style={[
              styles.unitCard,
              hasEmergency && styles.unitCardEmergency,
            ]}
            onPress={() => onSelectUnit(unit.id)}
          >
            <View style={styles.unitTop}>
              <Image source={HELMET_UNIT} style={styles.thumb} resizeMode="cover" />
              <View style={styles.unitMeta}>
                <View style={styles.unitTitleRow}>
                  <Text style={styles.unitName}>{unit.name}</Text>
                  <StatusChip label={stateInfo.label} bg={stateInfo.bg} fg={stateInfo.fg} />
                </View>
                <Text style={styles.assigneeText}>
                  {unit.assignee} • {unit.zone}
                </Text>
                <Text style={styles.pathText}>
                  ID: {unit.id} • {status ? `Uptime ${formatUptime(dev.uptime_seconds)}` : 'No live signal'}
                </Text>
              </View>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>TEMP</Text>
                <Text style={styles.metricVal}>
                  {status ? fmtNum(bme.temperature_c, 1, '°C') : 'Unavailable'}
                </Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>MOTION</Text>
                <Text style={styles.metricVal}>
                  {status ? formatStatusLabel(mpu.motion_state) : 'Unavailable'}
                </Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>ACTION</Text>
                <Text style={[styles.metricVal, { color: THEME.amber }]}>Open Monitor ›</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  summaryStrip: {
    flexDirection: 'row',
    backgroundColor: THEME.dark,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginBottom: 14,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
  },
  summaryCell: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, backgroundColor: THEME.darkBorder },
  summaryLabel: {
    color: '#94A3B8',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  summaryNum: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: THEME.text },
  addBtn: {
    backgroundColor: THEME.dark,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  formCard: {
    backgroundColor: THEME.surface,
    borderColor: THEME.amber,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  formTitle: { fontSize: 15, fontWeight: '800', color: THEME.text },
  formHint: { fontSize: 12, color: THEME.textSubtle, marginTop: 3, marginBottom: 6, lineHeight: 17 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: THEME.textMuted, marginTop: 8, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: THEME.surfaceMuted,
    color: THEME.text,
  },
  errText: { color: THEME.errFg, fontSize: 12.5, fontWeight: '700', marginTop: 8 },
  saveBtn: {
    backgroundColor: THEME.amber,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  unitCard: {
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  unitCardEmergency: {
    borderColor: THEME.errSolid,
    borderWidth: 2,
    backgroundColor: '#FFF5F5',
  },
  unitTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: 10,
    borderColor: THEME.border,
    borderWidth: 1,
  },
  unitMeta: { flex: 1, gap: 3 },
  unitTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  unitName: { fontSize: 16, fontWeight: '800', color: THEME.text },
  assigneeText: { fontSize: 13.5, fontWeight: '600', color: THEME.textMuted },
  pathText: { fontSize: 11.5, color: THEME.textSubtle, fontFamily: 'monospace' },
  metricsRow: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 10,
    borderTopColor: '#F1F5F9',
    borderTopWidth: 1,
    gap: 8,
  },
  metricCell: { flex: 1 },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.textSubtle,
    letterSpacing: 0.6,
  },
  metricVal: { fontSize: 13, fontWeight: '700', color: THEME.text, marginTop: 2 },
});
