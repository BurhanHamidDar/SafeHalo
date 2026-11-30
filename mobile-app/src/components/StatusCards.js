import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../theme';

export function StatusChip({ label, bg = THEME.mutedBg, fg = THEME.mutedFg }) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Card({ title, subtitle, chipLabel, chipColors, children }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{title}</Text>
          {subtitle ? <Text style={styles.cardSubtitle}>{subtitle}</Text> : null}
        </View>
        {chipLabel ? (
          <StatusChip
            label={chipLabel}
            bg={chipColors ? chipColors.bg : THEME.mutedBg}
            fg={chipColors ? chipColors.fg : THEME.mutedFg}
          />
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function KeyValueRow({ label, value, bold = false, mono = false, last = false }) {
  return (
    <View style={[styles.kvRow, last && styles.kvRowLast]}>
      <Text style={styles.kvLabel}>{label}</Text>
      <Text
        style={[
          styles.kvValue,
          bold && styles.kvBold,
          mono && styles.kvMono,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

export function KpiTile({ label, value, sublabel, accent = THEME.dark }) {
  return (
    <View style={styles.kpiTile}>
      <View style={[styles.kpiAccent, { backgroundColor: accent }]} />
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={styles.kpiValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {sublabel ? (
        <Text style={styles.kpiSub} numberOfLines={1}>
          {sublabel}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: THEME.border,
    borderBottomWidth: 1,
    paddingBottom: 10,
    marginBottom: 10,
    gap: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.text,
    letterSpacing: 0.2,
  },
  cardSubtitle: {
    fontSize: 12,
    color: THEME.textSubtle,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomColor: '#F1F5F9',
    borderBottomWidth: 1,
    gap: 10,
  },
  kvRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  kvLabel: {
    color: THEME.textMuted,
    fontSize: 13.5,
    flexShrink: 1,
  },
  kvValue: {
    color: THEME.text,
    fontSize: 14,
    textAlign: 'right',
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
  kvBold: {
    fontWeight: '700',
  },
  kvMono: {
    fontFamily: 'monospace',
    fontSize: 12.5,
  },
  kpiTile: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    overflow: 'hidden',
  },
  kpiAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  kpiValue: {
    fontSize: 19,
    fontWeight: '800',
    color: THEME.text,
    fontVariant: ['tabular-nums'],
  },
  kpiSub: {
    fontSize: 12,
    color: THEME.textMuted,
    marginTop: 4,
  },
});
