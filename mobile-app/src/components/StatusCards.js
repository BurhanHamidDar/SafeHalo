import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../theme';

export function HazardBar({ height = 4, color = THEME.amber }) {
  return (
    <View style={[styles.hazardWrap, { height }]}>
      <View style={[styles.hazardMain, { backgroundColor: color }]} />
      <View style={[styles.hazardBlock, { backgroundColor: THEME.dark }]} />
      <View style={[styles.hazardBlock, { backgroundColor: color }]} />
      <View style={[styles.hazardBlock, { backgroundColor: THEME.dark }]} />
    </View>
  );
}

export function StatusChip({
  label,
  bg = THEME.mutedBg,
  fg = THEME.mutedFg,
  dotColor = null,
}) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      {dotColor ? <View style={[styles.chipDot, { backgroundColor: dotColor }]} /> : null}
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Card({
  title,
  kicker,
  subtitle,
  chipLabel,
  chipColors,
  children,
  accentColor,
}) {
  return (
    <View style={styles.card}>
      {accentColor ? <View style={[styles.cardAccentEdge, { backgroundColor: accentColor }]} /> : null}
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          {kicker ? <Text style={styles.cardKicker}>{kicker}</Text> : null}
          <Text style={styles.cardTitle}>{title}</Text>
          {subtitle ? <Text style={styles.cardSubtitle}>{subtitle}</Text> : null}
        </View>
        {chipLabel ? (
          <StatusChip
            label={chipLabel}
            bg={chipColors ? chipColors.bg : THEME.mutedBg}
            fg={chipColors ? chipColors.fg : THEME.mutedFg}
            dotColor={chipColors ? chipColors.dot : null}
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
      <Text style={[styles.kvValue, bold && styles.kvBold, mono && styles.kvMono]}>
        {value}
      </Text>
    </View>
  );
}

export function ThermalGaugeBar({ tempC, thresholdC = 35.0 }) {
  const minScale = 10;
  const maxScale = 55;
  const hasTemp = typeof tempC === 'number' && !Number.isNaN(tempC);
  const clampedTemp = hasTemp ? Math.max(minScale, Math.min(maxScale, tempC)) : minScale;
  const fillPct = hasTemp ? ((clampedTemp - minScale) / (maxScale - minScale)) * 100 : 0;
  const threshPct = ((Math.max(minScale, Math.min(maxScale, thresholdC)) - minScale) / (maxScale - minScale)) * 100;
  const hot = hasTemp && tempC >= thresholdC;

  return (
    <View style={styles.gaugeWrap}>
      <View style={styles.gaugeLabels}>
        <Text style={styles.gaugeScaleText}>10°C</Text>
        <Text style={styles.gaugeThreshText}>
          AUTO-FAN TRIGGER: {thresholdC.toFixed(1)}°C
        </Text>
        <Text style={styles.gaugeScaleText}>55°C</Text>
      </View>
      <View style={styles.gaugeTrack}>
        {hasTemp ? (
          <View
            style={[
              styles.gaugeFill,
              {
                width: `${Math.max(4, fillPct)}%`,
                backgroundColor: hot ? THEME.amber : THEME.okSolid,
              },
            ]}
          />
        ) : null}
        <View style={[styles.gaugeMarker, { left: `${threshPct}%` }]} />
      </View>
    </View>
  );
}

export function AxisReadoutGrid({ title, unit, x, y, z, decimals = 2 }) {
  const fmt = (v) =>
    v !== null && v !== undefined && typeof v === 'number' && !Number.isNaN(v)
      ? v.toFixed(decimals)
      : '--';

  return (
    <View style={styles.axisBlock}>
      <View style={styles.axisHeader}>
        <Text style={styles.axisTitle}>{title}</Text>
        <Text style={styles.axisUnit}>{unit}</Text>
      </View>
      <View style={styles.axisRow}>
        {[
          { k: 'X', val: fmt(x) },
          { k: 'Y', val: fmt(y) },
          { k: 'Z', val: fmt(z) },
        ].map((item) => (
          <View key={item.k} style={styles.axisCell}>
            <Text style={styles.axisKey}>{item.k}</Text>
            <Text style={styles.axisVal}>{item.val}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hazardWrap: {
    flexDirection: 'row',
    width: '100%',
    overflow: 'hidden',
  },
  hazardMain: { flex: 1 },
  hazardBlock: { width: 14, marginLeft: 3 },
  card: {
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardAccentEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 3.5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomColor: THEME.surfaceRecessed,
    borderBottomWidth: 1,
    paddingBottom: 10,
    marginBottom: 10,
    gap: 10,
  },
  cardKicker: {
    fontSize: 10,
    fontWeight: '800',
    color: THEME.amber,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: THEME.text,
    letterSpacing: -0.1,
  },
  cardSubtitle: {
    fontSize: 12,
    color: THEME.textSubtle,
    marginTop: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 5,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  chipText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomColor: THEME.surfaceRecessed,
    borderBottomWidth: 1,
    gap: 10,
  },
  kvRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  kvLabel: {
    color: THEME.textMuted,
    fontSize: 13,
    fontWeight: '500',
    flexShrink: 1,
  },
  kvValue: {
    color: THEME.text,
    fontSize: 13.5,
    textAlign: 'right',
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
  kvBold: { fontWeight: '800' },
  kvMono: { fontFamily: 'monospace', fontSize: 12.5 },
  gaugeWrap: { marginTop: 10, marginBottom: 4 },
  gaugeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  gaugeScaleText: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.textSubtle,
    fontVariant: ['tabular-nums'],
  },
  gaugeThreshText: {
    fontSize: 10,
    fontWeight: '800',
    color: THEME.amber,
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },
  gaugeTrack: {
    height: 10,
    backgroundColor: THEME.surfaceRecessed,
    borderRadius: 5,
    position: 'relative',
    overflow: 'hidden',
    borderColor: THEME.border,
    borderWidth: 1,
  },
  gaugeFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: 4,
  },
  gaugeMarker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2.5,
    backgroundColor: THEME.dark,
  },
  axisBlock: {
    backgroundColor: THEME.surfaceMuted,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  axisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  axisTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: THEME.textSubtle,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  axisUnit: {
    fontSize: 10.5,
    fontWeight: '700',
    color: THEME.textSubtle,
    fontFamily: 'monospace',
  },
  axisRow: {
    flexDirection: 'row',
    gap: 8,
  },
  axisCell: {
    flex: 1,
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 7,
    paddingHorizontal: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  axisKey: {
    fontSize: 11,
    fontWeight: '800',
    color: THEME.amber,
  },
  axisVal: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.text,
    fontFamily: 'monospace',
    fontVariant: ['tabular-nums'],
  },
});
