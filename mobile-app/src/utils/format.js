import { THEME } from '../theme';

export function formatStatusLabel(st) {
  if (!st) return 'Unknown';
  return st.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatUptime(sec) {
  if (typeof sec !== 'number' || Number.isNaN(sec)) return '--';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function fmtNum(val, decimals, unit) {
  if (val === null || val === undefined || typeof val !== 'number' || Number.isNaN(val)) {
    return 'Unavailable';
  }
  return `${val.toFixed(decimals)}${unit ? ` ${unit}` : ''}`;
}

export function chipColorsForStatus(status) {
  if (status === 'connected') {
    return { bg: THEME.okBg, fg: THEME.okFg };
  }
  if (
    status === 'waiting_for_contact' ||
    status === 'poor_signal' ||
    status === 'initialising'
  ) {
    return { bg: THEME.warnBg, fg: THEME.warnFg };
  }
  if (status === 'read_error' || status === 'data_invalid') {
    return { bg: THEME.errBg, fg: THEME.errFg };
  }
  return { bg: THEME.mutedBg, fg: THEME.mutedFg };
}

export function overallStateStyle(level) {
  switch (level) {
    case 'normal':
      return { bg: THEME.okBg, fg: THEME.okFg, border: THEME.okBorder, label: 'NORMAL' };
    case 'caution':
      return { bg: THEME.warnBg, fg: THEME.warnFg, border: THEME.warnBorder, label: 'CAUTION' };
    case 'device_issue':
      return { bg: THEME.warnBg, fg: THEME.warnFg, border: THEME.warnBorder, label: 'DEVICE ISSUE' };
    case 'anomaly_check':
      return { bg: THEME.warnBg, fg: THEME.warnFg, border: THEME.warnBorder, label: 'ANOMALY CHECK' };
    case 'emergency':
      return { bg: THEME.errBg, fg: THEME.errFg, border: THEME.errBorder, label: 'EMERGENCY' };
    default:
      return { bg: THEME.mutedBg, fg: THEME.mutedFg, border: THEME.border, label: 'CONNECTING' };
  }
}
