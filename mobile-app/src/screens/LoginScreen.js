import React, { useState } from 'react';
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { HazardBar } from '../components/StatusCards';
import { THEME } from '../theme';

const SITE_HERO = require('../../assets/site-hero.jpg');
const HELMET_UNIT = require('../../assets/helmet-unit.jpg');
const APP_ICON = require('../../assets/icon.png');

export default function LoginScreen({ cfg, onChangeCfg, onLogin }) {
  const [unitCode, setUnitCode] = useState('UNIT-01');
  const [passcode, setPasscode] = useState('2026');
  const [error, setError] = useState('');

  const topPad = Platform.OS === 'android' ? RNStatusBar.currentHeight || 24 : 44;

  const handleSubmit = () => {
    const cleanUnit = unitCode.trim();
    const cleanPass = passcode.trim();
    if (!cleanUnit) {
      setError('Enter a default helmet unit label.');
      return;
    }
    if (cleanPass !== '2026' && cleanPass.toUpperCase() !== 'SAFEHALO') {
      setError('Invalid supervisor access PIN.');
      return;
    }
    setError('');
    onLogin({ unitLabel: cleanUnit });
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <ImageBackground source={SITE_HERO} style={styles.hero} resizeMode="cover">
            <View style={[styles.heroScrim, { paddingTop: topPad + 14 }]}>
              <View style={styles.topRow}>
                <View style={styles.brandBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.badgeText}>SUPERVISOR CONSOLE</Text>
                </View>
                <Text style={styles.versionTag}>FW v1.0.0</Text>
              </View>

              <View style={styles.heroBottom}>
                <View style={styles.heroTitleCol}>
                  <View style={styles.brandRow}>
                    <Image source={APP_ICON} style={styles.brandLogo} resizeMode="cover" />
                    <Text style={styles.brandTitle}>SAFEHALO</Text>
                  </View>
                  <Text style={styles.brandSub}>
                    Field Telemetry, Thermal Fan Monitor &amp; Multi-Helmet SOS Dispatch
                  </Text>
                </View>
                <View style={styles.helmetFrame}>
                  <Image source={HELMET_UNIT} style={styles.helmetThumb} resizeMode="cover" />
                </View>
              </View>
            </View>
          </ImageBackground>

          <HazardBar height={4} color={THEME.amber} />

          <View style={styles.consoleBody}>
            <Text style={styles.sectionKicker}>ACCESS CREDENTIALS</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Primary Unit Name</Text>
              <TextInput
                style={styles.input}
                value={unitCode}
                onChangeText={setUnitCode}
                autoCapitalize="characters"
                placeholder="UNIT-01"
                placeholderTextColor="#64748B"
              />
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Supervisor PIN</Text>
                <Text style={styles.hintChip}>DEMO PIN: 2026</Text>
              </View>
              <TextInput
                style={styles.input}
                value={passcode}
                onChangeText={setPasscode}
                secureTextEntry
                keyboardType="default"
                placeholder="Enter PIN"
                placeholderTextColor="#64748B"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Telemetry Transport</Text>
              <View style={styles.segmentedTrack}>
                <Pressable
                  style={[
                    styles.segBtn,
                    cfg.mode === 'firebase' && styles.segBtnActive,
                  ]}
                  onPress={() => onChangeCfg((c) => ({ ...c, mode: 'firebase' }))}
                >
                  <Text
                    style={[
                      styles.segText,
                      cfg.mode === 'firebase' && styles.segTextActive,
                    ]}
                  >
                    Firebase Fleet Cloud
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.segBtn,
                    cfg.mode === 'local' && styles.segBtnActive,
                  ]}
                  onPress={() => onChangeCfg((c) => ({ ...c, mode: 'local' }))}
                >
                  <Text
                    style={[
                      styles.segText,
                      cfg.mode === 'local' && styles.segTextActive,
                    ]}
                  >
                    Direct AP (Offline)
                  </Text>
                </Pressable>
              </View>
            </View>

            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable style={styles.launchBtn} onPress={handleSubmit}>
              <Text style={styles.launchBtnText}>AUTHENTICATE &amp; ENTER FLEET</Text>
            </Pressable>

            <View style={styles.disclaimerCard}>
              <Text style={styles.disclaimerTitle}>PROTOTYPE BOUNDARY</Text>
              <Text style={styles.disclaimerText}>
                Educational early-warning system only — not certified PPE or a medical device.
                Helmet buzzer and RGB safety patterns continue operating autonomously even when
                wireless connectivity drops.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.dark },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, backgroundColor: THEME.dark },
  hero: { minHeight: 248, backgroundColor: THEME.darkRecessed },
  heroScrim: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'rgba(13, 15, 18, 0.72)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(18, 21, 25, 0.85)',
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: THEME.amberBright,
  },
  badgeText: {
    color: '#F1F5F9',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  versionTag: {
    color: '#94A3B8',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '700',
  },
  heroBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 14,
    marginTop: 28,
  },
  heroTitleCol: { flex: 1 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  brandLogo: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    borderWidth: 1,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  brandSub: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 18,
  },
  helmetFrame: {
    padding: 3,
    backgroundColor: THEME.darkElevated,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 10,
  },
  helmetThumb: {
    width: 74,
    height: 74,
    borderRadius: 7,
  },
  consoleBody: {
    flex: 1,
    backgroundColor: THEME.dark,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  sectionKicker: {
    color: THEME.amberBright,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginBottom: 14,
  },
  fieldGroup: { marginBottom: 15 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  hintChip: {
    color: THEME.amberBright,
    fontFamily: 'monospace',
    fontSize: 10.5,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    backgroundColor: THEME.darkRecessed,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 7,
    color: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14.5,
    fontWeight: '600',
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: THEME.darkRecessed,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 8,
    padding: 4,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: THEME.darkElevated,
    borderColor: THEME.amber,
    borderWidth: 1,
  },
  segText: {
    color: '#94A3B8',
    fontSize: 12.5,
    fontWeight: '700',
  },
  segTextActive: {
    color: '#FFFFFF',
  },
  errorBanner: {
    backgroundColor: 'rgba(200, 30, 30, 0.18)',
    borderColor: THEME.errSolid,
    borderWidth: 1,
    borderRadius: 7,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12.5,
    fontWeight: '700',
  },
  launchBtn: {
    backgroundColor: THEME.amber,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  launchBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  disclaimerCard: {
    marginTop: 22,
    backgroundColor: THEME.darkRecessed,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 8,
    padding: 13,
  },
  disclaimerTitle: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  disclaimerText: {
    color: '#94A3B8',
    fontSize: 11.5,
    lineHeight: 16.5,
  },
});
