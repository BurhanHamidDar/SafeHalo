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
    return { bg: THEME.okBg, fg: THEME.okFg, dot: THEME.okSolid };
  }
  if (
    status === 'waiting_for_contact' ||
    status === 'poor_signal' ||
    status === 'initialising'
  ) {
    return { bg: THEME.warnBg, fg: THEME.warnFg, dot: THEME.warnSolid };
  }
  if (status === 'read_error' || status === 'data_invalid') {
    return { bg: THEME.errBg, fg: THEME.errFg, dot: THEME.errSolid };
  }
  return { bg: THEME.mutedBg, fg: THEME.mutedFg, dot: THEME.textSubtle };
}

export function overallStateStyle(level) {
  switch (level) {
    case 'normal':
      return {
        bg: THEME.okBg,
        fg: THEME.okFg,
        border: THEME.okBorder,
        solid: THEME.okSolid,
        label: 'NORMAL',
      };
    case 'caution':
      return {
        bg: THEME.warnBg,
        fg: THEME.warnFg,
        border: THEME.warnBorder,
        solid: THEME.amberBright,
        label: 'CAUTION',
      };
    case 'device_issue':
      return {
        bg: THEME.warnBg,
        fg: THEME.warnFg,
        border: THEME.warnBorder,
        solid: THEME.warnSolid,
        label: 'DEVICE ISSUE',
      };
    case 'anomaly_check':
      return {
        bg: THEME.orangeSoft,
        fg: '#9A3412',
        border: '#FDBA74',
        solid: THEME.amber,
        label: 'WAKE CHECK',
      };
    case 'emergency':
      return {
        bg: THEME.errBg,
        fg: THEME.errFg,
        border: THEME.errBorder,
        solid: THEME.errSolid,
        label: 'EMERGENCY',
      };
    default:
      return {
        bg: THEME.mutedBg,
        fg: THEME.mutedFg,
        border: THEME.border,
        solid: THEME.textSubtle,
        label: 'STANDBY',
      };
  }
}

export function ledColorForState(ledState) {
  if (!ledState) return THEME.textSubtle;
  if (ledState.includes('red') || ledState.includes('anomaly')) return THEME.errSolid;
  if (ledState.includes('yellow')) return THEME.amberBright;
  if (ledState.includes('green')) return THEME.okSolid;
  return THEME.textSubtle;
}
