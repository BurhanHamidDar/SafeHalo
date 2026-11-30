import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, KeyValueRow } from '../components/StatusCards';
import { THEME } from '../theme';
import { formatStatusLabel, ledColorForState } from '../utils/format';

export default function SystemSettingsScreen({
  unit,
  onUpdateUnit,
  cfg,
  onChangeCfg,
  telemetry,
  tempInput,
  onChangeTempInput,
  onApplyTempThreshold,
  onTestSound,
  onLogout,
  busyAction,
}) {
  const dev = (telemetry && telemetry.device) || {};
  const act = (telemetry && telemetry.actuators) || {};
  const settings = (telemetry && telemetry.settings) || {};
  const fansOn = !!(act.fan_1_on || act.fan_2_on);
  const ledColor = ledColorForState(act.led_state);

  const stepThreshold = (delta) => {
    const curr = parseFloat(tempInput);
    const base = Number.isNaN(curr) ? 35.0 : curr;
    const next = Math.max(20.0, Math.min(50.0, base + delta));
    onChangeTempInput(next.toFixed(1));
  };

  return (
    <View>
      <Card
        kicker="CREW ASSIGNMENT"
        title="Helmet Identity"
        subtitle={`Firebase node: /safehalo/${unit.id}`}
      >
        <Text style={styles.inputLabel}>Helmet Name</Text>
        <TextInput
          style={styles.input}
          value={unit.name}
          onChangeText={(v) => onUpdateUnit(unit.id, { name: v })}
        />
        <View style={styles.rowFields}>
          <View style={styles.colField}>
            <Text style={styles.inputLabel}>Worker / Role</Text>
            <TextInput
              style={styles.input}
              value={unit.assignee}
              onChangeText={(v) => onUpdateUnit(unit.id, { assignee: v })}
            />
          </View>
          <View style={styles.colField}>
            <Text style={styles.inputLabel}>Work Zone</Text>
            <TextInput
              style={styles.input}
              value={unit.zone}
              onChangeText={(v) => onUpdateUnit(unit.id, { zone: v })}
            />
          </View>
        </View>
      </Card>

      <Card
        kicker="COOLING AUTOMATION"
        title="Fan Trigger Temperature"
        subtitle="Prototype demonstration threshold (20–50 °C)"
        chipLabel={
          typeof settings.caution_temp_c === 'number'
            ? `${settings.caution_temp_c.toFixed(1)} °C`
            : '35.0 °C'
        }
        chipColors={{ bg: THEME.orangeSoft, fg: THEME.amber, dot: THEME.amber }}
        accentColor={THEME.amber}
      >
        <Text style={styles.helperText}>
          Helmet cooling fans switch ON automatically when ambient temperature reaches this level.
        </Text>
        <View style={styles.threshRow}>
          <Pressable style={styles.stepBtn} onPress={() => stepThreshold(-0.5)}>
            <Text style={styles.stepBtnText}>-0.5</Text>
          </Pressable>
          <TextInput
            style={styles.threshInput}
            keyboardType="decimal-pad"
            value={tempInput}
            onChangeText={onChangeTempInput}
          />
          <Pressable style={styles.stepBtn} onPress={() => stepThreshold(0.5)}>
            <Text style={styles.stepBtnText}>+0.5</Text>
          </Pressable>
          <Pressable
            style={[styles.primaryBtn, (busyAction || !telemetry) && styles.btnDisabled]}
            disabled={busyAction || !telemetry}
            onPress={onApplyTempThreshold}
          >
            <Text style={styles.primaryBtnText}>Apply</Text>
          </Pressable>
        </View>
      </Card>

      <Card kicker="TRANSPORT" title="Data Link & Mode">
        <View style={styles.modeTrack}>
          <Pressable
            style={[styles.modeBtn, cfg.mode === 'firebase' && styles.modeBtnActive]}
            onPress={() => onChangeCfg((c) => ({ ...c, mode: 'firebase' }))}
          >
            <Text
              style={[
                styles.modeBtnText,
                cfg.mode === 'firebase' && styles.modeBtnTextActive,
              ]}
            >
              Firebase Cloud
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeBtn, cfg.mode === 'local' && styles.modeBtnActive]}
            onPress={() => onChangeCfg((c) => ({ ...c, mode: 'local' }))}
          >
            <Text
              style={[
                styles.modeBtnText,
                cfg.mode === 'local' && styles.modeBtnTextActive,
              ]}
            >
              Direct AP (192.168.4.1)
            </Text>
          </Pressable>
        </View>

        <Text style={styles.inputLabel}>Firebase RTDB URL</Text>
        <TextInput
          style={styles.input}
          value={cfg.rtdbUrl}
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={(v) => onChangeCfg((c) => ({ ...c, rtdbUrl: v }))}
        />
        <Text style={styles.inputLabel}>Fleet Root Path</Text>
        <TextInput
          style={styles.input}
          value={cfg.rootPath}
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={(v) => onChangeCfg((c) => ({ ...c, rootPath: v }))}
        />
        <Text style={styles.inputLabel}>Local Helmet AP URL ({unit.id})</Text>
        <TextInput
          style={styles.input}
          value={unit.localBaseUrl}
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={(v) => onUpdateUnit(unit.id, { localBaseUrl: v })}
        />
      </Card>

      <Card kicker="HARDWARE HEALTH" title="Actuators & App Audio">
        <View style={styles.ledStatusRow}>
          <Text style={styles.ledStatusLabel}>RGB Beacon Hardware</Text>
          <View style={styles.ledStatusRight}>
            <View style={[styles.ledDot, { backgroundColor: ledColor }]} />
            <Text style={styles.ledStatusVal}>{formatStatusLabel(act.led_state)}</Text>
          </View>
        </View>
        <KeyValueRow label="Helmet Buzzer" value={act.buzzer_active ? 'ACTIVE' : 'Off'} bold />
        <KeyValueRow
          label="Cooling Fans"
          value={fansOn ? 'ON (Auto Caution)' : 'Off (Auto on caution)'}
        />
        <KeyValueRow label="Battery" value="Not monitored" />
        <KeyValueRow label="Firmware" value={dev.firmware_version || '--'} mono last />

        <View style={styles.actionStack}>
          <Pressable style={styles.darkBtn} onPress={onTestSound}>
            <Text style={styles.darkBtnText}>Test App Siren / Caution Chime</Text>
          </Pressable>
          <Pressable style={styles.logoutBtn} onPress={onLogout}>
            <Text style={styles.logoutBtnText}>Sign Out to Console Gate</Text>
          </Pressable>
        </View>
      </Card>

      <View style={styles.noticeBox}>
        <Text style={styles.noticeText}>
          Prototype Notice: SafeHalo is an educational early-warning system, not certified PPE or a
          medical device. Keep device media volume up for loud audible alerts.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowFields: { flexDirection: 'row', gap: 10 },
  colField: { flex: 1 },
  helperText: { fontSize: 12.5, color: THEME.textMuted, marginBottom: 10, lineHeight: 18 },
  threshRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  stepBtn: {
    backgroundColor: THEME.surfaceRecessed,
    borderColor: THEME.borderStrong,
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  stepBtnText: {
    color: THEME.text,
    fontSize: 12.5,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  threshInput: {
    width: 72,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    borderRadius: 7,
    paddingHorizontal: 6,
    paddingVertical: 9,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    backgroundColor: THEME.surfaceMuted,
    color: THEME.text,
    fontVariant: ['tabular-nums'],
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: THEME.amber,
    borderRadius: 7,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13.5 },
  btnDisabled: { opacity: 0.5 },
  modeTrack: {
    flexDirection: 'row',
    backgroundColor: THEME.surfaceRecessed,
    borderRadius: 8,
    padding: 3,
    gap: 4,
    marginBottom: 8,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: THEME.dark },
  modeBtnText: { color: THEME.textMuted, fontSize: 12, fontWeight: '700' },
  modeBtnTextActive: { color: '#FFFFFF' },
  inputLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: THEME.textMuted,
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13,
    backgroundColor: THEME.surfaceMuted,
    color: THEME.text,
  },
  ledStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomColor: THEME.surfaceRecessed,
    borderBottomWidth: 1,
  },
  ledStatusLabel: { color: THEME.textMuted, fontSize: 13, fontWeight: '500' },
  ledStatusRight: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  ledDot: { width: 9, height: 9, borderRadius: 4.5 },
  ledStatusVal: { color: THEME.text, fontSize: 13.5, fontWeight: '800' },
  actionStack: { gap: 8, marginTop: 12 },
  darkBtn: {
    backgroundColor: THEME.dark,
    borderRadius: 7,
    paddingVertical: 12,
    alignItems: 'center',
  },
  darkBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13.5 },
  logoutBtn: {
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.borderStrong,
    borderWidth: 1,
    borderRadius: 7,
    paddingVertical: 11,
    alignItems: 'center',
  },
  logoutBtnText: { color: THEME.errFg, fontWeight: '800', fontSize: 13 },
  noticeBox: {
    backgroundColor: THEME.surfaceRecessed,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  noticeText: { fontSize: 11.5, color: THEME.textMuted, lineHeight: 16.5 },
});
