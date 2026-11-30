import React, { useState } from 'react';
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { THEME } from '../theme';

const SITE_HERO = require('../../assets/site-hero.jpg');
const HELMET_UNIT = require('../../assets/helmet-unit.jpg');

export default function LoginScreen({ cfg, onChangeCfg, onLogin }) {
  const [unitCode, setUnitCode] = useState('UNIT-01');
  const [passcode, setPasscode] = useState('2026');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const cleanUnit = unitCode.trim();
    const cleanPass = passcode.trim();
    if (!cleanUnit) {
      setError('Enter a helmet unit ID.');
      return;
    }
    if (cleanPass !== '2026' && cleanPass.toUpperCase() !== 'SAFEHALO') {
      setError('Invalid supervisor access code (demo code: 2026).');
      return;
    }
    setError('');
    onLogin({ unitLabel: cleanUnit });
  };

  return (
    <ImageBackground source={SITE_HERO} style={styles.bg} resizeMode="cover">
      <View style={styles.scrim}>
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scroll}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.brandBlock}>
                <View style={styles.amberBar} />
                <Text style={styles.kicker}>FIELD SAFETY MONITORING</Text>
                <Text style={styles.brandTitle}>SafeHalo</Text>
                <Text style={styles.brandSub}>
                  Supervisor Console for Smart Helmet Telemetry &amp; Emergency Alerts
                </Text>
              </View>

              <View style={styles.card}>
                <View style={styles.unitPreviewRow}>
                  <Image source={HELMET_UNIT} style={styles.helmetThumb} resizeMode="cover" />
                  <View style={styles.unitPreviewText}>
                    <Text style={styles.cardTitle}>Supervisor Sign-In</Text>
                    <Text style={styles.cardHint}>
                      Connect to live helmet telemetry via Firebase or direct AP.
                    </Text>
                  </View>
                </View>

                <Text style={styles.label}>Site / Helmet Unit ID</Text>
                <TextInput
                  style={styles.input}
                  value={unitCode}
                  onChangeText={setUnitCode}
                  autoCapitalize="characters"
                  placeholder="UNIT-01"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Supervisor Access Code (Demo: 2026)</Text>
                <TextInput
                  style={styles.input}
                  value={passcode}
                  onChangeText={setPasscode}
                  secureTextEntry
                  placeholder="Enter access code"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Connection Mode</Text>
                <View style={styles.modeRow}>
                  <Pressable
                    style={[
                      styles.modeChip,
                      cfg.mode === 'firebase' && styles.modeChipActive,
                    ]}
                    onPress={() => onChangeCfg((c) => ({ ...c, mode: 'firebase' }))}
                  >
                    <Text
                      style={[
                        styles.modeChipText,
                        cfg.mode === 'firebase' && styles.modeChipTextActive,
                      ]}
                    >
                      Firebase Cloud
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.modeChip,
                      cfg.mode === 'local' && styles.modeChipActive,
                    ]}
                    onPress={() => onChangeCfg((c) => ({ ...c, mode: 'local' }))}
                  >
                    <Text
                      style={[
                        styles.modeChipText,
                        cfg.mode === 'local' && styles.modeChipTextActive,
                      ]}
                    >
                      Local AP (Offline)
                    </Text>
                  </Pressable>
                </View>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <Pressable style={styles.loginBtn} onPress={handleSubmit}>
                  <Text style={styles.loginBtnText}>Open Supervisor Console</Text>
                </Pressable>
              </View>

              <Text style={styles.footerNote}>
                Educational prototype only — not certified PPE or a medical device. Local helmet
                SOS alarms remain active even without network connectivity.
              </Text>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: THEME.dark },
  scrim: { flex: 1, backgroundColor: 'rgba(11, 17, 28, 0.78)' },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 20,
  },
  brandBlock: {
    paddingTop: 10,
  },
  amberBar: {
    width: 44,
    height: 4,
    backgroundColor: THEME.amberBright,
    borderRadius: 2,
    marginBottom: 10,
  },
  kicker: {
    color: THEME.amberBright,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandSub: {
    color: '#CBD5E1',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  card: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderColor: THEME.darkBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
  },
  unitPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomColor: THEME.darkBorder,
    borderBottomWidth: 1,
  },
  helmetThumb: {
    width: 58,
    height: 58,
    borderRadius: 10,
    borderColor: THEME.darkBorder,
    borderWidth: 1,
  },
  unitPreviewText: { flex: 1 },
  cardTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  cardHint: { color: '#94A3B8', fontSize: 12.5, marginTop: 2, lineHeight: 17 },
  label: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 8,
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14.5,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  modeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#1E293B',
    alignItems: 'center',
  },
  modeChipActive: {
    borderColor: THEME.amberBright,
    backgroundColor: 'rgba(217, 119, 6, 0.2)',
  },
  modeChipText: {
    color: '#CBD5E1',
    fontSize: 12.5,
    fontWeight: '700',
  },
  modeChipTextActive: {
    color: '#FBBF24',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12.5,
    marginTop: 10,
    fontWeight: '600',
  },
  loginBtn: {
    backgroundColor: THEME.amber,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  footerNote: {
    color: '#94A3B8',
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 8,
  },
});
