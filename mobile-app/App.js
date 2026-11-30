import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import {
  Alert,
  Animated,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';

SplashScreen.preventAutoHideAsync().catch(() => {});
import { DEFAULT_CONFIG, DEFAULT_UNITS } from './src/config';
import {
  acknowledgeUnitAlert,
  fetchFleetTelemetry,
  setUnitCautionTemperature,
} from './src/api';
import { THEME } from './src/theme';
import { TabIcon } from './src/components/NavIcons';
import LoginScreen from './src/screens/LoginScreen';
import FleetScreen from './src/screens/FleetScreen';
import OverviewScreen from './src/screens/OverviewScreen';
import TelemetryScreen from './src/screens/TelemetryScreen';
import AlertsEventsScreen from './src/screens/AlertsEventsScreen';
import SystemSettingsScreen from './src/screens/SystemSettingsScreen';

const UNIT_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'telemetry', label: 'Sensors' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'settings', label: 'Settings' },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const splashOpacity = useRef(new Animated.Value(1)).current;
  const [session, setSession] = useState(null); // null -> LoginScreen
  const [units, setUnits] = useState(DEFAULT_UNITS);
  const [selectedUnitId, setSelectedUnitId] = useState(null); // null -> FleetScreen
  const [activeTab, setActiveTab] = useState('overview');
  const [cfg, setCfg] = useState(DEFAULT_CONFIG);

  const [telemetryByUnit, setTelemetryByUnit] = useState({});
  const [staleByUnit, setStaleByUnit] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [busyAction, setBusyAction] = useState(false);
  const [tempInput, setTempInput] = useState('35.0');
  const [alarmMuted, setAlarmMuted] = useState(false);

  const alarmPlayer = useAudioPlayer(require('./assets/alarm.wav'));
  const cautionPlayer = useAudioPlayer(require('./assets/caution.wav'));

  const uptimeTrackerRef = useRef({});
  const lastEmergencyKeyRef = useRef('');
  const lastCautionCountRef = useRef(0);
  const tempInputEditedRef = useRef(false);
  const inFlightRef = useRef(false);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    const holdTimer = setTimeout(() => {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start(() => setShowSplash(false));
    }, 1100);
    return () => clearTimeout(holdTimer);
  }, [splashOpacity]);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
    }).catch(() => {});
    alarmPlayer.loop = true;
    alarmPlayer.volume = 1.0;
    cautionPlayer.loop = false;
    cautionPlayer.volume = 1.0;
  }, [alarmPlayer, cautionPlayer]);

  const poll = useCallback(async () => {
    if (!session || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const fleetData = await fetchFleetTelemetry(
        cfg,
        units,
        selectedUnitId || (units[0] && units[0].id)
      );
      setErrorMsg('');
      setTelemetryByUnit(fleetData);

      const now = Date.now();
      const nextStale = {};
      let emergencySignature = '';
      let cautionActiveCount = 0;

      units.forEach((u) => {
        const entry = fleetData[u.id];
        const status = entry && entry.status;
        if (status && status.device) {
          const up = status.device.uptime_seconds;
          const prev = uptimeTrackerRef.current[u.id];
          if (!prev || prev.uptime !== up) {
            uptimeTrackerRef.current[u.id] = { uptime: up, at: now };
            nextStale[u.id] = false;
          } else if (cfg.mode === 'firebase') {
            nextStale[u.id] = (now - prev.at) > cfg.staleDeviceTimeoutMs;
          } else {
            nextStale[u.id] = false;
          }

          const al = status.alerts || {};
          if (al.sos_active || al.possible_fall_active) {
            emergencySignature += `${u.id}:${al.sos_active ? 'S' : 'F'}|`;
          }
          if (al.env_caution_active) {
            cautionActiveCount += 1;
          }
        }
      });

      setStaleByUnit(nextStale);

      if (emergencySignature && emergencySignature !== lastEmergencyKeyRef.current) {
        setAlarmMuted(false);
        Vibration.vibrate([250, 150, 250, 150, 250]);
      } else if (!emergencySignature && lastEmergencyKeyRef.current) {
        setAlarmMuted(false);
      }
      lastEmergencyKeyRef.current = emergencySignature;

      if (cautionActiveCount > lastCautionCountRef.current && !emergencySignature) {
        cautionPlayer.seekTo(0).catch(() => {});
        cautionPlayer.play();
      }
      lastCautionCountRef.current = cautionActiveCount;

      if (selectedUnitId && fleetData[selectedUnitId] && fleetData[selectedUnitId].status) {
        const selStatus = fleetData[selectedUnitId].status;
        if (
          !tempInputEditedRef.current &&
          selStatus.settings &&
          typeof selStatus.settings.caution_temp_c === 'number'
        ) {
          setTempInput(selStatus.settings.caution_temp_c.toFixed(1));
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Connection failed');
    } finally {
      inFlightRef.current = false;
    }
  }, [cfg, session, units, selectedUnitId, cautionPlayer]);

  useEffect(() => {
    if (!session) return undefined;
    poll();
    const id = setInterval(poll, cfg.pollIntervalMs);
    return () => clearInterval(id);
  }, [poll, cfg.pollIntervalMs, session]);

  // Identify highest-priority emergency across all helmets in the fleet
  const emergencyUnit = units.find((u) => {
    const st = telemetryByUnit[u.id] && telemetryByUnit[u.id].status;
    return st && st.alerts && (st.alerts.sos_active || st.alerts.possible_fall_active);
  }) || null;

  const emergencyStatus = emergencyUnit && telemetryByUnit[emergencyUnit.id]
    ? telemetryByUnit[emergencyUnit.id].status
    : null;
  const emergencyActive = !!session && !!emergencyUnit;

  useEffect(() => {
    if (emergencyActive && !alarmMuted) {
      alarmPlayer.loop = true;
      alarmPlayer.volume = 1.0;
      if (!alarmPlayer.playing) {
        alarmPlayer.seekTo(0).catch(() => {});
        alarmPlayer.play();
      }
    } else if (alarmPlayer.playing) {
      alarmPlayer.pause();
      alarmPlayer.seekTo(0).catch(() => {});
    }
  }, [emergencyActive, alarmMuted, alarmPlayer]);

  const handleAckEmergency = async () => {
    if (!emergencyUnit) return;
    setBusyAction(true);
    try {
      await acknowledgeUnitAlert(cfg, emergencyUnit);
      setTimeout(poll, 450);
    } catch (err) {
      Alert.alert('Acknowledge Failed', err.message || 'Check connection');
    } finally {
      setBusyAction(false);
    }
  };

  const handleOpenUnit = (unitId, targetTab = 'overview') => {
    tempInputEditedRef.current = false;
    setSelectedUnitId(unitId);
    setActiveTab(targetTab);
  };

  const handleAddUnit = (unitObj) => {
    setUnits((prev) => [...prev, unitObj]);
  };

  const handleUpdateUnit = (unitId, patch) => {
    setUnits((prev) =>
      prev.map((u) => (u.id === unitId ? { ...u, ...patch } : u))
    );
  };

  const selectedUnit = units.find((u) => u.id === selectedUnitId) || null;
  const selectedEntry = selectedUnit ? telemetryByUnit[selectedUnit.id] : null;
  const selectedTelemetry = selectedEntry ? selectedEntry.status : null;
  const selectedEvents = selectedEntry ? selectedEntry.events : [];

  const handleApplyTempThreshold = async () => {
    if (!selectedUnit) return;
    const parsed = parseFloat(tempInput);
    if (Number.isNaN(parsed) || parsed < 20 || parsed > 50) {
      Alert.alert('Invalid Threshold', 'Enter a prototype temperature between 20.0 °C and 50.0 °C.');
      return;
    }
    setBusyAction(true);
    try {
      await setUnitCautionTemperature(cfg, selectedUnit, parsed);
      tempInputEditedRef.current = false;
      setTimeout(poll, 500);
    } catch (err) {
      Alert.alert('Update Failed', err.message || 'Check connection');
    } finally {
      setBusyAction(false);
    }
  };

  const handleTestSound = async () => {
    try {
      await cautionPlayer.seekTo(0);
      cautionPlayer.volume = 1.0;
      cautionPlayer.play();
    } catch (_) {}
  };

  const handleLogout = () => {
    if (alarmPlayer.playing) {
      alarmPlayer.pause();
    }
    setSession(null);
    setSelectedUnitId(null);
    setActiveTab('overview');
  };

  if (showSplash) {
    return (
      <Animated.View style={[styles.splashRoot, { opacity: splashOpacity }]}>
        <StatusBar style="light" />
        <View style={styles.splashCenter}>
          <Image
            source={require('./assets/splash-icon.png')}
            style={styles.splashLogo}
            resizeMode="contain"
          />
        </View>
        <View style={styles.splashFooter}>
          <View style={styles.splashDivider} />
          <Text style={styles.splashFooterText}>SUPERVISOR SAFETY MONITOR · PROTOTYPE</Text>
        </View>
      </Animated.View>
    );
  }

  if (!session) {
    return (
      <>
        <StatusBar style="light" />
        <LoginScreen
          cfg={cfg}
          onChangeCfg={setCfg}
          onLogin={(info) => {
            setSession(info);
            // Pre-select default unit name if edited on login screen
            if (info.unitLabel && info.unitLabel !== 'UNIT-01') {
              handleUpdateUnit('unit01', { name: info.unitLabel });
            }
            setSelectedUnitId(null); // Land on Fleet Multi-Helmet overview
          }}
        />
      </>
    );
  }

  const anyOnline = units.some((u) => telemetryByUnit[u.id] && telemetryByUnit[u.id].status && !staleByUnit[u.id]);
  const connText = errorMsg
    ? 'Offline'
    : anyOnline
      ? cfg.mode === 'firebase'
        ? 'Cloud Live'
        : 'AP Live'
      : 'Syncing';

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />

      <View style={styles.topbar}>
        <View style={styles.topLeft}>
          {selectedUnit ? (
            <Pressable
              style={styles.backBtn}
              onPress={() => setSelectedUnitId(null)}
            >
              <Text style={styles.backBtnText}>‹ Fleet</Text>
            </Pressable>
          ) : null}
          <View>
            <Text style={styles.topTitle}>
              {selectedUnit ? selectedUnit.name : 'SafeHalo Fleet'}
            </Text>
            <Text style={styles.topSub}>
              {selectedUnit
                ? `${selectedUnit.assignee} • ${selectedUnit.zone}`
                : `${units.length} helmet(s) • ${cfg.mode === 'firebase' ? 'Firebase RTDB' : 'Local AP'}`}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.connPill,
            {
              backgroundColor: errorMsg
                ? THEME.errSolid
                : anyOnline
                  ? '#15803D'
                  : '#334155',
            },
          ]}
        >
          <Text style={styles.connPillText}>{connText}</Text>
        </View>
      </View>

      {emergencyActive && emergencyStatus ? (
        <View style={styles.sosBanner}>
          <Text style={styles.sosTitle}>
            {emergencyStatus.alerts.sos_active
              ? `SOS ACTIVE — ${emergencyUnit.name}`
              : `POSSIBLE FALL — ${emergencyUnit.name}`}
          </Text>
          <Text style={styles.sosSub}>
            {emergencyUnit.assignee} ({emergencyUnit.zone}):{' '}
            {emergencyStatus.alerts.sos_active
              ? 'Manual emergency alert triggered. Verify immediately.'
              : 'Sudden movement + no response detected. Verify with worker.'}
          </Text>
          <View style={styles.sosActions}>
            {selectedUnitId !== emergencyUnit.id ? (
              <Pressable
                style={styles.openUnitBtn}
                onPress={() => handleOpenUnit(emergencyUnit.id, 'overview')}
              >
                <Text style={styles.openUnitBtnText}>Open Helmet</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={[styles.ackBtn, busyAction && styles.btnDisabled]}
              disabled={busyAction}
              onPress={handleAckEmergency}
            >
              <Text style={styles.ackBtnText}>Acknowledge</Text>
            </Pressable>
            <Pressable
              style={styles.muteBtn}
              onPress={() => setAlarmMuted((m) => !m)}
            >
              <Text style={styles.muteBtnText}>
                {alarmMuted ? 'Unmute' : 'Silence'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!selectedUnit ? (
          <FleetScreen
            units={units}
            telemetryByUnit={telemetryByUnit}
            staleByUnit={staleByUnit}
            onSelectUnit={(id) => handleOpenUnit(id, 'overview')}
            onAddUnit={handleAddUnit}
          />
        ) : (
          <>
            {activeTab === 'overview' ? (
              <OverviewScreen
                unit={selectedUnit}
                telemetry={selectedTelemetry}
                events={selectedEvents}
                errorMsg={errorMsg}
                onOpenAlerts={() => setActiveTab('alerts')}
                onOpenTelemetry={() => setActiveTab('telemetry')}
              />
            ) : null}
            {activeTab === 'telemetry' ? (
              <TelemetryScreen telemetry={selectedTelemetry} />
            ) : null}
            {activeTab === 'alerts' ? (
              <AlertsEventsScreen telemetry={selectedTelemetry} events={selectedEvents} />
            ) : null}
            {activeTab === 'settings' ? (
              <SystemSettingsScreen
                unit={selectedUnit}
                onUpdateUnit={handleUpdateUnit}
                cfg={cfg}
                onChangeCfg={setCfg}
                telemetry={selectedTelemetry}
                tempInput={tempInput}
                onChangeTempInput={(v) => {
                  tempInputEditedRef.current = true;
                  setTempInput(v);
                }}
                onApplyTempThreshold={handleApplyTempThreshold}
                onTestSound={handleTestSound}
                onLogout={handleLogout}
                busyAction={busyAction}
              />
            ) : null}
          </>
        )}
      </ScrollView>

      {selectedUnit ? (
        <View style={styles.tabBar}>
          {UNIT_TABS.map((tab) => {
            const active = activeTab === tab.id;
            const color = active ? THEME.amber : THEME.textSubtle;
            const unitAlerts = (selectedTelemetry && selectedTelemetry.alerts) || {};
            return (
              <Pressable
                key={tab.id}
                style={styles.tabItem}
                onPress={() => setActiveTab(tab.id)}
              >
                <TabIcon name={tab.id} color={color} />
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
                {tab.id === 'alerts' &&
                (unitAlerts.sos_active || unitAlerts.possible_fall_active) ? (
                  <View style={styles.alertBadgeDot} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={styles.fleetFooterBar}>
          <Pressable style={styles.fleetFooterBtn} onPress={handleTestSound}>
            <Text style={styles.fleetFooterText}>Test Siren Sound</Text>
          </Pressable>
          <Pressable
            style={styles.fleetFooterBtn}
            onPress={() =>
              setCfg((c) => ({
                ...c,
                mode: c.mode === 'firebase' ? 'local' : 'firebase',
              }))
            }
          >
            <Text style={styles.fleetFooterText}>
              Switch to {cfg.mode === 'firebase' ? 'Local AP' : 'Firebase'}
            </Text>
          </Pressable>
          <Pressable style={styles.fleetFooterBtn} onPress={handleLogout}>
            <Text style={[styles.fleetFooterText, { color: THEME.errFg }]}>Sign Out</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.bg },
  topbar: {
    backgroundColor: THEME.dark,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: THEME.darkBorder,
    borderBottomWidth: 1,
    gap: 8,
  },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  backBtn: {
    backgroundColor: THEME.darkElevated,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  backBtnText: { color: THEME.amberBright, fontSize: 13, fontWeight: '800' },
  topTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: 0.2 },
  topSub: { color: '#94A3B8', fontSize: 11.5, marginTop: 1 },
  connPill: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  connPillText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' },
  sosBanner: {
    backgroundColor: THEME.errSolid,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomColor: '#7F1D1D',
    borderBottomWidth: 2,
    gap: 5,
  },
  sosTitle: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800', letterSpacing: 0.3 },
  sosSub: { color: '#FEE2E2', fontSize: 12.5, lineHeight: 17 },
  sosActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  openUnitBtn: {
    flex: 1,
    backgroundColor: THEME.amberBright,
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  openUnitBtnText: { color: THEME.dark, fontWeight: '800', fontSize: 13 },
  ackBtn: {
    flex: 1.1,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  ackBtnText: { color: THEME.errFg, fontWeight: '800', fontSize: 13 },
  muteBtn: {
    flex: 0.85,
    backgroundColor: '#7F1D1D',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  muteBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12.5 },
  btnDisabled: { opacity: 0.6 },
  scrollContent: { padding: 14, paddingBottom: 20 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopColor: THEME.border,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    position: 'relative',
  },
  tabLabel: { fontSize: 11, fontWeight: '700', color: THEME.textSubtle },
  tabLabelActive: { color: THEME.amber },
  alertBadgeDot: {
    position: 'absolute',
    top: 0,
    right: '26%',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.errSolid,
  },
  fleetFooterBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopColor: THEME.border,
    borderTopWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    gap: 8,
  },
  fleetFooterBtn: {
    flex: 1,
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  fleetFooterText: { color: THEME.text, fontSize: 12, fontWeight: '700' },
  splashRoot: {
    flex: 1,
    backgroundColor: '#131C2D',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  splashCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  splashLogo: {
    width: 280,
    height: 280,
  },
  splashFooter: {
    alignItems: 'center',
    gap: 10,
  },
  splashDivider: {
    width: 48,
    height: 3,
    borderRadius: 2,
    backgroundColor: THEME.amberBright,
  },
  splashFooterText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
});
