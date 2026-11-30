function fetchWithTimeout(url, options = {}, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(timer)
  );
}

function normalizeRoot(rootPath) {
  const trimmed = (rootPath || '/safehalo').trim().replace(/\/+$/, '');
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function buildFirebaseUrl(cfg, suffix = '') {
  const base = (cfg.rtdbUrl || '').trim().replace(/\/+$/, '');
  const root = normalizeRoot(cfg.rootPath);
  const auth = (cfg.authToken || '').trim();
  let url = `${base}${root}${suffix}.json`;
  if (auth) {
    url += `?auth=${encodeURIComponent(auth)}`;
  }
  return url;
}

export async function fetchFleetTelemetry(cfg, units, activeUnitId) {
  if (cfg.mode === 'local') {
    const activeUnit = units.find((u) => u.id === activeUnitId) || units[0];
    if (!activeUnit) return {};
    const base = (activeUnit.localBaseUrl || 'http://192.168.4.1').trim().replace(/\/+$/, '');
    const [statusRes, eventsRes] = await Promise.all([
      fetchWithTimeout(`${base}/api/status`, { cache: 'no-store' }),
      fetchWithTimeout(`${base}/api/events`, { cache: 'no-store' }),
    ]);
    if (!statusRes.ok) {
      throw new Error(`Local HTTP ${statusRes.status}`);
    }
    const status = await statusRes.json();
    const eventsWrap = eventsRes.ok ? await eventsRes.json() : { events: [] };
    return {
      [activeUnit.id]: {
        status,
        events: eventsWrap.events || [],
      },
    };
  }

  // Single REST fetch retrieves all /safehalo/<unitId> branches at once
  const res = await fetchWithTimeout(buildFirebaseUrl(cfg, ''), {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Firebase HTTP ${res.status}`);
  }
  const tree = await res.json();
  const out = {};
  if (tree && typeof tree === 'object') {
    Object.keys(tree).forEach((unitId) => {
      const node = tree[unitId];
      if (node && typeof node === 'object') {
        out[unitId] = {
          status: node.status || null,
          events: (node.events && node.events.events) || [],
        };
      }
    });
  }
  return out;
}

export async function acknowledgeUnitAlert(cfg, unit) {
  if (cfg.mode === 'local') {
    const base = (unit.localBaseUrl || 'http://192.168.4.1').trim().replace(/\/+$/, '');
    const res = await fetchWithTimeout(`${base}/api/sos/acknowledge`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error(`Local HTTP ${res.status}`);
    return res.json();
  }

  const res = await fetchWithTimeout(
    buildFirebaseUrl(cfg, `/${unit.id}/commands/sos_ack`),
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: 'true',
    }
  );
  if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
  return true;
}

export async function setUnitCautionTemperature(cfg, unit, tempC) {
  if (cfg.mode === 'local') {
    const base = (unit.localBaseUrl || 'http://192.168.4.1').trim().replace(/\/+$/, '');
    const res = await fetchWithTimeout(
      `${base}/api/settings/temp?c=${encodeURIComponent(tempC.toFixed(1))}`,
      { method: 'POST' }
    );
    if (!res.ok) throw new Error(`Local HTTP ${res.status}`);
    return res.json();
  }

  const res = await fetchWithTimeout(
    buildFirebaseUrl(cfg, `/${unit.id}/commands/caution_temp_c`),
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: tempC.toFixed(1),
    }
  );
  if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
  return true;
}
