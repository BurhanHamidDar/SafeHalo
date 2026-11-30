import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, KeyValueRow } from '../components/StatusCards';
import { THEME } from '../theme';
import { formatStatusLabel } from '../utils/format';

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

  return (
    <View>
      <Card
        title="Helmet Assignment"
        subtitle={`Unit ID: ${unit.id}`}
      >
        <Text style={styles.inputLabel}>Helmet Name</Text>
        <TextInput
          style={styles.input}
          value={unit.name}
          onChangeText={(v) => onUpdateUnit(unit.id, { name: v })}
        />
        <Text style={styles.inputLabel}>Assigned Worker / Role</Text>
        <TextInput
          style={styles.input}
          value={unit.assignee}
          onChangeText={(v) => onUpdateUnit(unit.id, { assignee: v })}
        />
        <Text style={styles.inputLabel}>Work Zone</Text>
        <TextInput
          style={styles.input}
          value={unit.zone}
          onChangeText={(v) => onUpdateUnit(unit.id, { zone: v })}
        />
      </Card>
      <Card
        title="Cooling Fan Temperature Threshold"
        subtitle="Prototype demonstration setting (20-50 °C)"
        chipLabel={
          typeof settings.caution_temp_c === 'number'
            ? `${settings.caution_temp_c.toFixed(1)} °C`
            : '35.0 °C'
        }
        chipColors={{ bg: THEME.amberSoft, fg: THEME.warnFg }}
      >
        <Text style={styles.helperText}>
          Helmet cooling fans turn ON automatically when ambient temperature reaches this value.
        </Text>
        <View style={styles.threshRow}>
          <TextInput
            style={styles.threshInput}
            keyboardType="decimal-pad"
            value={tempInput}
            onChangeText={onChangeTempInput}
          />
          <Pressable
            style={[styles.primaryBtn, (busyAction || !telemetry) && styles.btnDisabled]}
            disabled={busyAction || !telemetry}
            onPress={onApplyTempThreshold}
          >
            <Text style={styles.primaryBtnText}>Apply Threshold</Text>
          </Pressable>
        </View>
      </Card>

      <Card title="Data Link & Mode" subtitle="Switch between Cloud and Offline AP">
        <View style={styles.modeRow}>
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
              Local AP (192.168.4.1)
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

      <Card title="Hardware & Audio Diagnostics">
        <KeyValueRow label="RGB Indicator" value={formatStatusLabel(act.led_state)} bold />
        <KeyValueRow label="Helmet Buzzer" value={act.buzzer_active ? 'ACTIVE' : 'Off'} bold />
        <KeyValueRow
          label="Cooling Fans"
          value={fansOn ? 'ON (Auto Caution)' : 'Off (Auto on caution)'}
        />
        <KeyValueRow label="Battery" value="Not monitored" />
        <KeyValueRow label="Firmware" value={dev.firmware_version || '--'} last />

        <View style={styles.actionStack}>
          <Pressable style={styles.darkBtn} onPress={onTestSound}>
            <Text style={styles.darkBtnText}>Test App Siren / Caution Sound</Text>
          </Pressable>
          <Pressable style={styles.logoutBtn} onPress={onLogout}>
            <Text style={styles.logoutBtnText}>Sign Out to Login Screen</Text>
          </Pressable>
        </View>
      </Card>

      <View style={styles.noticeBox}>
        <Text style={styles.noticeText}>
          Prototype Safety Notice: SafeHalo is an educational early-warning prototype, not certified
          PPE or a medical device. Keep phone media volume up for audible supervisor alerts.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  helperText: { fontSize: 13, color: THEME.textMuted, marginBottom: 10, lineHeight: 18 },
  threshRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  threshInput: {
    width: 90,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    backgroundColor: THEME.surfaceMuted,
    color: THEME.text,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: THEME.amber,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  btnDisabled: { opacity: 0.55 },
  modeRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceMuted,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: THEME.dark, borderColor: THEME.dark },
  modeBtnText: { color: THEME.textMuted, fontSize: 12.5, fontWeight: '700' },
  modeBtnTextActive: { color: '#FFFFFF' },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.textMuted,
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13,
    backgroundColor: THEME.surfaceMuted,
    color: THEME.text,
  },
  actionStack: { gap: 8, marginTop: 12 },
  darkBtn: {
    backgroundColor: THEME.dark,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  darkBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  logoutBtn: {
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
  },
  logoutBtnText: { color: THEME.errFg, fontWeight: '700', fontSize: 13.5 },
  noticeBox: {
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  noticeText: { fontSize: 12, color: THEME.textMuted, lineHeight: 17 },
});
