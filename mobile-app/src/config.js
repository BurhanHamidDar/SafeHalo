export const DEFAULT_CONFIG = {
  mode: 'firebase', // 'firebase' | 'local'
  rtdbUrl: 'https://safe-halo-e6acb-default-rtdb.asia-southeast1.firebasedatabase.app',
  rootPath: '/safehalo',
  authToken: '',
  pollIntervalMs: 1000,
  staleDeviceTimeoutMs: 10000,
};

export const DEFAULT_UNITS = [
  {
    id: 'unit01',
    name: 'Helmet 01',
    assignee: 'Primary Unit (Bench / Field)',
    zone: 'Zone A',
    localBaseUrl: 'http://192.168.4.1',
  },
];
