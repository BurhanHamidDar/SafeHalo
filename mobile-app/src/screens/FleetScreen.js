import React, { useState } from 'react';
import {
  Image,
  ImageBackground,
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

const SITE_HERO = require('../../assets/site-hero.jpg');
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
    if (
      al.sos_active ||
      al.possible_fall_active ||
      al.env_caution_active ||
      al.fall_wake_check_active
    ) {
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
      setFormErr(`Unit "${cleanId}" is already registered.`);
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
      <ImageBackground
        source={SITE_HERO}
        style={styles.fleetHero}
        imageStyle={styles.fleetHeroBg}
        resizeMode="cover"
      >
        <View style={styles.fleetHeroScrim}>
          <View style={styles.fleetHeroTop}>
            <View>
              <Text style={styles.heroKicker}>WORKSITE FLEET ROSTER</Text>
              <Text style={styles.heroHeadline}>Active Helmets &amp; Crew</Text>
            </View>
            <Pressable
              style={[styles.assignBtn, showAddForm && styles.assignBtnCancel]}
              onPress={() => setShowAddForm((s) => !s)}
            >
              <Text style={styles.assignBtnText}>
                {showAddForm ? 'Close Form' : '+ Assign Helmet'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.counterGrid}>
            <View style={styles.counterBox}>
              <Text style={styles.counterLabel}>REGISTERED</Text>
              <Text style={styles.counterValue}>{units.length}</Text>
            </View>
            <View style={styles.counterBox}>
              <Text style={styles.counterLabel}>LIVE TELEMETRY</Text>
              <Text style={[styles.counterValue, { color: '#4ADE80' }]}>{onlineCount}</Text>
            </View>
            <View style={styles.counterBox}>
              <Text style={styles.counterLabel}>ALERTS</Text>
              <Text
                style={[
                  styles.counterValue,
                  { color: alertCount > 0 ? '#F87171' : '#FFFFFF' },
                ]}
              >
                {alertCount}
              </Text>
            </View>
          </View>
        </View>
      </ImageBackground>

      {showAddForm ? (
        <View style={styles.formCard}>
          <Text style={styles.formKicker}>NEW ASSIGNMENT</Text>
          <Text style={styles.formTitle}>Register Helmet &amp; Worker</Text>
          <Text style={styles.formHint}>
            Reads `/safehalo/&lt;unitId&gt;` in Firebase RTDB. Units without built hardware
            honestly display Offline until powered on.
          </Text>

          <View style={styles.formRow}>
            <View style={styles.formCol}>
              <Text style={styles.inputLabel}>Unit ID</Text>
              <TextInput
                style={styles.input}
                value={newId}
                onChangeText={setNewId}
                autoCapitalize="none"
                placeholder="unit02"
              />
            </View>
            <View style={styles.formCol}>
              <Text style={styles.inputLabel}>Zone</Text>
              <TextInput
                style={styles.input}
                value={newZone}
                onChangeText={setNewZone}
                placeholder="Zone B"
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formCol}>
              <Text style={styles.inputLabel}>Helmet Name</Text>
              <TextInput
                style={styles.input}
                value={newName}
                onChangeText={setNewName}
                placeholder="Helmet 02"
              />
            </View>
            <View style={styles.formCol}>
              <Text style={styles.inputLabel}>Worker / Role</Text>
              <TextInput
                style={styles.input}
                value={newAssignee}
                onChangeText={setNewAssignee}
                placeholder="Worker B"
              />
            </View>
          </View>

          {formErr ? <Text style={styles.errText}>{formErr}</Text> : null}

          <Pressable style={styles.saveBtn} onPress={handleCreateUnit}>
            <Text style={styles.saveBtnText}>Add Unit to Dispatch Roster</Text>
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
        const act = (status && status.actuators) || {};
        const dev = (status && status.device) || {};
        const fansOn = !!(act.fan_1_on || act.fan_2_on);
        const hasEmergency = !!(alerts.sos_active || alerts.possible_fall_active);

        const stateInfo = !status
          ? {
              bg: THEME.mutedBg,
              fg: THEME.mutedFg,
              solid: THEME.textSubtle,
              label: 'OFFLINE',
            }
          : stale
            ? {
                bg: THEME.warnBg,
                fg: THEME.warnFg,
                solid: THEME.warnSolid,
                label: 'STALE LINK',
              }
            : overallStateStyle(alerts.overall_level);

        return (
          <Pressable
            key={unit.id}
            style={[styles.unitCard, hasEmergency && styles.unitCardEmergency]}
            onPress={() => onSelectUnit(unit.id)}
          >
            <View style={[styles.leftSpine, { backgroundColor: stateInfo.solid }]} />

            <View style={styles.unitBody}>
              <View style={styles.unitTop}>
                <View style={styles.thumbWrap}>
                  <Image source={HELMET_UNIT} style={styles.thumb} resizeMode="cover" />
                  <View style={styles.idTag}>
                    <Text style={styles.idTagText}>{unit.id}</Text>
                  </View>
                </View>

                <View style={styles.unitMeta}>
                  <View style={styles.unitHeaderRow}>
                    <Text style={styles.unitName} numberOfLines={1}>
                      {unit.name}
                    </Text>
                    <StatusChip
                      label={stateInfo.label}
                      bg={stateInfo.bg}
                      fg={stateInfo.fg}
                      dotColor={stateInfo.solid}
                    />
                  </View>

                  <Text style={styles.assigneeText} numberOfLines={1}>
                    {unit.assignee} • {unit.zone}
                  </Text>
                  <Text style={styles.uptimeText}>
                    {status
                      ? `Live uptime ${formatUptime(dev.uptime_seconds)}`
                      : 'Waiting for unit heartbeat'}
                  </Text>
                </View>
              </View>

              <View style={styles.telemetryStrip}>
                <View style={styles.stripCell}>
                  <Text style={styles.stripLabel}>AMBIENT</Text>
                  <Text style={styles.stripVal}>
                    {status ? fmtNum(bme.temperature_c, 1, '°C') : '--'}
                  </Text>
                </View>
                <View style={styles.stripDivider} />
                <View style={styles.stripCell}>
                  <Text style={styles.stripLabel}>MOTION</Text>
                  <Text style={styles.stripVal}>
                    {status ? formatStatusLabel(mpu.motion_state) : '--'}
                  </Text>
                </View>
                <View style={styles.stripDivider} />
                <View style={styles.stripCell}>
                  <Text style={styles.stripLabel}>FANS</Text>
                  <Text
                    style={[
                      styles.stripVal,
                      fansOn && { color: THEME.amber },
                    ]}
                  >
                    {status ? (fansOn ? 'ACTIVE' : 'Standby') : '--'}
                  </Text>
                </View>
                <View style={styles.inspectBadge}>
                  <Text style={styles.inspectBadgeText}>OPEN ›</Text>
                </View>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fleetHero: {
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 14,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    backgroundColor: THEME.dark,
  },
  fleetHeroBg: { opacity: 0.35 },
  fleetHeroScrim: {
    backgroundColor: 'rgba(13, 15, 18, 0.78)',
    padding: 15,
    gap: 14,
  },
  fleetHeroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  heroKicker: {
    color: THEME.amberBright,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  heroHeadline: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
  },
  assignBtn: {
    backgroundColor: THEME.amber,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  assignBtnCancel: {
    backgroundColor: THEME.darkElevated,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
  },
  assignBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  counterGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  counterBox: {
    flex: 1,
    backgroundColor: 'rgba(26, 30, 36, 0.9)',
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 7,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  counterLabel: {
    color: '#94A3B8',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  counterValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  formCard: {
    backgroundColor: THEME.surface,
    borderColor: THEME.amber,
    borderWidth: 1.2,
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
  },
  formKicker: {
    color: THEME.amber,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  formTitle: { fontSize: 15.5, fontWeight: '800', color: THEME.text, marginTop: 2 },
  formHint: { fontSize: 12, color: THEME.textSubtle, marginTop: 4, lineHeight: 16.5 },
  formRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  formCol: { flex: 1 },
  inputLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: THEME.textMuted,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13.5,
    backgroundColor: THEME.surfaceMuted,
    color: THEME.text,
  },
  errText: { color: THEME.errSolid, fontSize: 12, fontWeight: '700', marginTop: 8 },
  saveBtn: {
    backgroundColor: THEME.dark,
    borderRadius: 7,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  unitCard: {
    flexDirection: 'row',
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 12,
    overflow: 'hidden',
  },
  unitCardEmergency: {
    borderColor: THEME.errSolid,
    borderWidth: 1.5,
    backgroundColor: '#FFF5F5',
  },
  leftSpine: { width: 5 },
  unitBody: { flex: 1, padding: 13, gap: 11 },
  unitTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumbWrap: { position: 'relative' },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: 8,
    borderColor: THEME.borderStrong,
    borderWidth: 1,
  },
  idTag: {
    position: 'absolute',
    bottom: -4,
    left: 4,
    right: 4,
    backgroundColor: THEME.dark,
    borderRadius: 3,
    paddingVertical: 1,
    alignItems: 'center',
  },
  idTagText: {
    color: THEME.amberBright,
    fontFamily: 'monospace',
    fontSize: 9.5,
    fontWeight: '800',
  },
  unitMeta: { flex: 1 },
  unitHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  unitName: { fontSize: 16, fontWeight: '800', color: THEME.text, flex: 1 },
  assigneeText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textMuted,
    marginTop: 3,
  },
  uptimeText: {
    fontSize: 11.5,
    fontFamily: 'monospace',
    color: THEME.textSubtle,
    marginTop: 3,
  },
  telemetryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 7,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 8,
  },
  stripCell: { flex: 1 },
  stripDivider: { width: 1, height: 24, backgroundColor: THEME.border },
  stripLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: THEME.textSubtle,
    letterSpacing: 0.7,
  },
  stripVal: {
    fontSize: 12.5,
    fontWeight: '800',
    color: THEME.text,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  inspectBadge: {
    backgroundColor: THEME.dark,
    borderRadius: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  inspectBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
