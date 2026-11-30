#ifndef SAFEHALO_DASHBOARD_ASSETS_H
#define SAFEHALO_DASHBOARD_ASSETS_H

#include <Arduino.h>
#include <pgmspace.h>

// Auto-generated from data/ by tools/build_dashboard_header.py

static const char DASHBOARD_INDEX_HTML[] PROGMEM = R"SAFEHALO_ASSET(
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SafeHalo Supervisor Dashboard</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div>
        <h1 class="brand">SafeHalo</h1>
        <p class="subtitle">Supervisor Local Dashboard (Prototype)</p>
      </div>
      <div class="conn-pill" id="conn-pill">Connecting...</div>
    </div>
  </header>

  <main class="container">
    <section id="sos-banner" class="sos-banner hidden" role="alert">
      <div class="sos-banner-text">
        <strong id="sos-banner-title">SOS ACTIVE</strong>
        <span id="sos-banner-sub">Manual emergency alert triggered on helmet. Verify worker immediately.</span>
      </div>
      <button id="ack-sos-btn" class="btn btn-danger" type="button">Acknowledge Alert</button>
    </section>

    <section class="card status-card">
      <div class="status-header">
        <div>
          <div class="label">Overall Device State</div>
          <div id="overall-badge" class="state-badge state-unknown">CONNECTING</div>
        </div>
        <div class="meta-right">
          <div>Uptime: <strong id="uptime">--</strong></div>
          <div>Phone link: <strong id="link-age">--</strong></div>
        </div>
      </div>
      <div id="active-alerts" class="alert-list">Waiting for initial status...</div>
    </section>

    <div class="grid">
      <section class="card">
        <div class="card-head">
          <h2>Environment</h2>
          <span id="env-status" class="chip chip-muted">--</span>
        </div>
        <div class="kv-row">
          <span>Sensor</span>
          <strong id="env-model">--</strong>
        </div>
        <div class="kv-row">
          <span>Ambient Temperature</span>
          <strong id="env-temp" class="metric">--</strong>
        </div>
        <div class="kv-row">
          <span>Relative Humidity</span>
          <strong id="env-hum">--</strong>
        </div>
        <div class="kv-row">
          <span>Pressure</span>
          <strong id="env-press">--</strong>
        </div>
        <div class="kv-row">
          <span>Last Reading Age</span>
          <span id="env-age">--</span>
        </div>
        <p class="note">Ambient air reading only — not body temperature or WBGT.</p>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>Motion (MPU6050)</h2>
          <span id="mpu-status" class="chip chip-muted">--</span>
        </div>
        <div class="kv-row">
          <span>Motion State</span>
          <strong id="mpu-state" class="metric">--</strong>
        </div>
        <div class="kv-row">
          <span>Accel Magnitude</span>
          <strong id="mpu-mag">--</strong>
        </div>
        <div class="kv-row">
          <span>Accel (X, Y, Z)</span>
          <span id="mpu-accel" class="mono">--</span>
        </div>
        <div class="kv-row">
          <span>Gyro (X, Y, Z)</span>
          <span id="mpu-gyro" class="mono">--</span>
        </div>
        <div class="kv-row">
          <span>Gyro Calibration</span>
          <span id="mpu-cal">--</span>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>Pulse &amp; SpO2 (MAX30102)</h2>
          <span id="max-status" class="chip chip-muted">--</span>
        </div>
        <div class="kv-row">
          <span>Module State</span>
          <strong id="max-quality">--</strong>
        </div>
        <div class="kv-row">
          <span>Pulse Rate</span>
          <strong id="max-hr" class="metric">--</strong>
        </div>
        <div class="kv-row">
          <span>SpO2 Estimate</span>
          <strong id="max-spo2" class="metric">--</strong>
        </div>
        <div class="kv-row">
          <span>Skin Contact</span>
          <span id="max-contact">--</span>
        </div>
        <p class="note">Optional module. Prototype estimates only — not for clinical diagnosis.</p>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>Actuators &amp; Device Health</h2>
          <span id="fw-version" class="chip chip-muted">--</span>
        </div>
        <div class="kv-row">
          <span>RGB Indicator</span>
          <strong id="act-led">--</strong>
        </div>
        <div class="kv-row">
          <span>Local Buzzer</span>
          <strong id="act-buzzer">--</strong>
        </div>
        <div class="kv-row">
          <span>Cooling Fans</span>
          <strong id="act-fans">--</strong>
        </div>
        <div class="kv-row">
          <span>Fan / Caution Temp (20-50 C)</span>
          <div style="display:flex;gap:6px;align-items:center;">
            <input id="temp-thresh-input" type="number" min="20" max="50" step="0.5" style="width:72px;padding:6px;border:1px solid #d1d5db;border-radius:6px;">
            <button id="temp-thresh-btn" class="btn btn-secondary btn-sm" type="button">Set</button>
          </div>
        </div>
        <div class="kv-row">
          <span>Battery</span>
          <span>Not monitored</span>
        </div>
        <div class="kv-row">
          <span>Wi-Fi AP / Clients</span>
          <span id="wifi-info">--</span>
        </div>
      </section>
    </div>

    <section class="card">
      <div class="card-head">
        <h2>Recent Events (Device Uptime)</h2>
        <span id="event-count" class="chip chip-muted">0</span>
      </div>
      <ul id="events-list" class="events-list">
        <li class="event-empty">No events loaded yet.</li>
      </ul>
    </section>

    <footer class="footer">
      <strong>Prototype Safety Notice:</strong> SafeHalo is an educational early-warning prototype over local Wi-Fi (no internet required). It is not certified PPE or a medical device and cannot diagnose heat illness or guarantee fall detection. Remote dashboard alerts work only while connected to the SafeHalo Wi-Fi network; local buzzer and LED alarms operate independently.
    </footer>
  </main>

  <script src="/app.js"></script>
</body>
</html>

)SAFEHALO_ASSET";

static const char DASHBOARD_STYLES_CSS[] PROGMEM = R"SAFEHALO_ASSET(
:root {
  --bg: #f4f6f8;
  --surface: #ffffff;
  --text: #111827;
  --muted: #4b5563;
  --border: #d1d5db;
  --ok-bg: #dcfce7;
  --ok-fg: #166534;
  --warn-bg: #fef3c7;
  --warn-fg: #92400e;
  --err-bg: #fee2e2;
  --err-fg: #991b1b;
  --muted-bg: #e5e7eb;
  --muted-fg: #374151;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.45;
  font-size: 16px;
}

.topbar {
  background: #111827;
  color: #ffffff;
  padding: 12px 16px;
  border-bottom: 3px solid #374151;
}

.topbar-inner {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.brand {
  margin: 0;
  font-size: 1.25rem;
  letter-spacing: 0.02em;
}

.subtitle {
  margin: 2px 0 0;
  font-size: 0.85rem;
  color: #d1d5db;
}

.conn-pill {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  background: #374151;
  color: #ffffff;
  white-space: nowrap;
}

.conn-ok { background: #166534; }
.conn-lost { background: #991b1b; }

.container {
  max-width: 960px;
  margin: 16px auto;
  padding: 0 12px 24px;
}

.hidden { display: none !important; }

.sos-banner {
  background: #b91c1c;
  color: #ffffff;
  border: 2px solid #7f1d1d;
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 14px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.sos-banner-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sos-banner-text strong {
  font-size: 1.2rem;
  letter-spacing: 0.03em;
}

.btn {
  border: 0;
  border-radius: 6px;
  padding: 12px 18px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  min-height: 44px;
}

.btn-danger {
  background: #ffffff;
  color: #991b1b;
}

.btn-secondary {
  background: #111827;
  color: #ffffff;
}

.btn-secondary.btn-active {
  background: #166534;
}

.btn-sm {
  padding: 8px 14px;
  font-size: 0.9rem;
  min-height: 38px;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 14px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.label {
  font-size: 0.85rem;
  color: var(--muted);
  margin-bottom: 4px;
}

.meta-right {
  text-align: right;
  font-size: 0.9rem;
  color: var(--muted);
}

.state-badge {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: 0.02em;
}

.state-normal { background: var(--ok-bg); color: var(--ok-fg); border: 1px solid #86efac; }
.state-caution, .state-device_issue { background: var(--warn-bg); color: var(--warn-fg); border: 1px solid #fcd34d; }
.state-emergency { background: var(--err-bg); color: var(--err-fg); border: 1px solid #fca5a5; }
.state-unknown { background: var(--muted-bg); color: var(--muted-fg); border: 1px solid var(--border); }

.alert-list {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  font-size: 0.95rem;
  color: var(--muted);
}

.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 700px) {
  .grid { grid-template-columns: 1fr 1fr; }
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
}

.card-head h2 {
  margin: 0;
  font-size: 1.05rem;
}

.chip {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}

.chip-ok { background: var(--ok-bg); color: var(--ok-fg); }
.chip-warn { background: var(--warn-bg); color: var(--warn-fg); }
.chip-err { background: var(--err-bg); color: var(--err-fg); }
.chip-muted { background: var(--muted-bg); color: var(--muted-fg); }

.kv-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  padding: 6px 0;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.95rem;
}

.kv-row:last-of-type { border-bottom: 0; }
.kv-row > span:first-child { color: var(--muted); }

.metric { font-size: 1.08rem; }
.mono { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.88rem; }

.note {
  margin: 10px 0 0;
  font-size: 0.82rem;
  color: var(--muted);
}

.events-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.events-list li {
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.92rem;
  display: flex;
  gap: 10px;
  align-items: baseline;
}

.events-list li:last-child { border-bottom: 0; }
.ev-time { font-family: ui-monospace, Consolas, monospace; color: var(--muted); min-width: 56px; }
.ev-lvl { font-weight: 700; text-transform: uppercase; font-size: 0.78rem; min-width: 96px; }
.event-empty { color: var(--muted); }

.footer {
  font-size: 0.84rem;
  color: var(--muted);
  background: #eef2f6;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
}

)SAFEHALO_ASSET";

static const char DASHBOARD_APP_JS[] PROGMEM = R"SAFEHALO_ASSET(
(function () {
  var lastSuccessMs = 0;
  var pollTimer = null;

  function $(id) { return document.getElementById(id); }

  function setChip(el, text, kind) {
    el.textContent = text;
    el.className = "chip " + (kind || "chip-muted");
  }

  function statusKind(st) {
    if (st === "connected") return "chip-ok";
    if (st === "waiting_for_contact" || st === "poor_signal" || st === "initialising") return "chip-warn";
    if (st === "read_error" || st === "data_invalid") return "chip-err";
    return "chip-muted";
  }

  function formatStatusLabel(st) {
    if (!st) return "Unknown";
    return st.replace(/_/g, " ");
  }

  function formatUptime(sec) {
    if (typeof sec !== "number" || isNaN(sec)) return "--";
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    if (h > 0) return h + "h " + m + "m " + s + "s";
    if (m > 0) return m + "m " + s + "s";
    return s + " s";
  }

  function fmtNum(val, decimals, unit) {
    if (val === null || val === undefined || typeof val !== "number" || isNaN(val)) {
      return "Unavailable";
    }
    return val.toFixed(decimals) + (unit ? " " + unit : "");
  }

  function renderStatus(data) {
    lastSuccessMs = Date.now();
    var pill = $("conn-pill");
    pill.textContent = "Connected (Local Wi-Fi)";
    pill.className = "conn-pill conn-ok";
    $("link-age").textContent = "Live";

    var dev = data.device || {};
    $("uptime").textContent = formatUptime(dev.uptime_seconds);
    $("fw-version").textContent = "v" + (dev.firmware_version || "--");
    $("wifi-info").textContent = (dev.ap_ssid || "SafeHalo") + " (" + (dev.connected_stations || 0) + " client)";

    var alerts = data.alerts || {};
    var lvl = alerts.overall_level || "unknown";
    var badge = $("overall-badge");
    badge.textContent = lvl.replace(/_/g, " ").toUpperCase();
    badge.className = "state-badge state-" + lvl;

    var sosBanner = $("sos-banner");
    if (alerts.sos_active || alerts.possible_fall_active) {
      $("sos-banner-title").textContent = alerts.sos_active
        ? "SOS ACTIVE"
        : "POSSIBLE FALL / MOVEMENT ANOMALY";
      $("sos-banner-sub").textContent = alerts.sos_active
        ? "Manual emergency alert triggered on helmet. Verify worker immediately."
        : "Sudden movement + no response detected. Verify with the worker immediately.";
      sosBanner.classList.remove("hidden");
    } else {
      sosBanner.classList.add("hidden");
    }

    var activeList = alerts.active_alerts || [];
    $("active-alerts").textContent = activeList.length > 0
      ? "Active alerts: " + activeList.join(" | ")
      : "No active warnings. Local monitoring active.";

    // Environment
    var bme = (data.sensors && data.sensors.bme280) || {};
    setChip($("env-status"), formatStatusLabel(bme.status), statusKind(bme.status));
    $("env-model").textContent = bme.sensor_model && bme.sensor_model !== "none" ? bme.sensor_model : "Not detected";
    $("env-temp").textContent = fmtNum(bme.temperature_c, 2, "C");
    if (bme.sensor_model === "BMP280") {
      $("env-hum").textContent = "Unavailable (BMP280)";
    } else {
      $("env-hum").textContent = fmtNum(bme.humidity_percent, 1, "%");
    }
    $("env-press").textContent = fmtNum(bme.pressure_hpa, 2, "hPa");
    $("env-age").textContent = (bme.updated_ms_ago !== null && bme.updated_ms_ago !== undefined)
      ? (bme.updated_ms_ago / 1000).toFixed(1) + " s ago"
      : "Unavailable";

    // MPU6050
    var mpu = (data.sensors && data.sensors.mpu6050) || {};
    setChip($("mpu-status"), formatStatusLabel(mpu.status), statusKind(mpu.status));
    $("mpu-state").textContent = mpu.motion_state ? mpu.motion_state : "Unavailable";
    $("mpu-mag").textContent = fmtNum(mpu.accel_magnitude_g, 2, "g");
    $("mpu-accel").textContent = (mpu.accel_x_g !== null && mpu.accel_x_g !== undefined)
      ? mpu.accel_x_g.toFixed(2) + ", " + mpu.accel_y_g.toFixed(2) + ", " + mpu.accel_z_g.toFixed(2) + " g"
      : "Unavailable";
    $("mpu-gyro").textContent = (mpu.gyro_x_dps !== null && mpu.gyro_x_dps !== undefined)
      ? mpu.gyro_x_dps.toFixed(1) + ", " + mpu.gyro_y_dps.toFixed(1) + ", " + mpu.gyro_z_dps.toFixed(1) + " dps"
      : "Unavailable";
    $("mpu-cal").textContent = mpu.calibrated ? "Calibrated" : "Uncalibrated";

    // MAX30102
    var mx = (data.sensors && data.sensors.max30102) || {};
    setChip($("max-status"), formatStatusLabel(mx.status), statusKind(mx.status));
    if (mx.status === "not_connected") {
      $("max-quality").textContent = "Sensor not connected - optional module";
    } else {
      $("max-quality").textContent = formatStatusLabel(mx.signal_quality || mx.status);
    }
    $("max-hr").textContent = mx.measurement_valid ? fmtNum(mx.heart_rate_bpm, 0, "bpm") : "Unavailable";
    $("max-spo2").textContent = mx.measurement_valid ? fmtNum(mx.spo2_percent, 0, "%") : "Unavailable";
    $("max-contact").textContent = mx.status === "not_connected"
      ? "Unavailable"
      : (mx.contact_detected ? "Detected" : "No contact");

    // Actuators & threshold
    var act = data.actuators || {};
    $("act-led").textContent = (act.led_state || "unknown").replace(/_/g, " ");
    $("act-buzzer").textContent = act.buzzer_active ? "ACTIVE" : "Off";
    var fansOn = !!(act.fan_1_on || act.fan_2_on);
    $("act-fans").textContent = fansOn ? "ON (Auto Caution)" : "Off (Auto on caution)";
    var set = data.settings || {};
    var inp = $("temp-thresh-input");
    if (inp && document.activeElement !== inp && typeof set.caution_temp_c === "number") {
      inp.value = set.caution_temp_c.toFixed(1);
    }
  }

  function renderEvents(data) {
    var list = $("events-list");
    var events = (data && data.events) || [];
    $("event-count").textContent = String(events.length);
    if (events.length === 0) {
      list.innerHTML = "<li class='event-empty'>No events recorded yet.</li>";
      return;
    }
    list.innerHTML = "";
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      var li = document.createElement("li");
      var t = document.createElement("span");
      t.className = "ev-time";
      t.textContent = formatUptime(ev.uptime_seconds);
      var l = document.createElement("span");
      l.className = "ev-lvl";
      l.textContent = ev.level || "info";
      var m = document.createElement("span");
      m.textContent = ev.message || ev.code || "";
      li.appendChild(t);
      li.appendChild(l);
      li.appendChild(m);
      list.appendChild(li);
    }
  }

  function fetchWithTimeout(url, options, timeoutMs) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, timeoutMs);
    var opts = options || {};
    opts.signal = ctrl.signal;
    return fetch(url, opts).finally(function () { clearTimeout(timer); });
  }

  function pollOnce() {
    fetchWithTimeout("/api/status", { cache: "no-store" }, 2500)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (statusData) {
        renderStatus(statusData);
        return fetchWithTimeout("/api/events", { cache: "no-store" }, 2500);
      })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (evData) { if (evData) renderEvents(evData); })
      .catch(function () {
        var ageSec = lastSuccessMs ? ((Date.now() - lastSuccessMs) / 1000).toFixed(0) : null;
        var pill = $("conn-pill");
        pill.textContent = "Connection lost";
        pill.className = "conn-pill conn-lost";
        $("link-age").textContent = ageSec ? ("Stale (" + ageSec + "s)") : "Disconnected";
      });
  }

  $("ack-sos-btn").addEventListener("click", function () {
    var btn = $("ack-sos-btn");
    btn.disabled = true;
    btn.textContent = "Acknowledging...";
    fetchWithTimeout("/api/sos/acknowledge", { method: "POST" }, 3000)
      .then(function (r) { return r.json(); })
      .then(function () { pollOnce(); })
      .catch(function () { alert("Could not reach SafeHalo to acknowledge alert."); })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = "Acknowledge Alert";
      });
  });

  $("temp-thresh-btn").addEventListener("click", function () {
    var val = parseFloat($("temp-thresh-input").value);
    if (isNaN(val) || val < 20 || val > 50) {
      alert("Enter a prototype threshold between 20.0 C and 50.0 C.");
      return;
    }
    var btn = $("temp-thresh-btn");
    btn.disabled = true;
    fetchWithTimeout("/api/settings/temp?c=" + encodeURIComponent(val.toFixed(1)), { method: "POST" }, 3000)
      .then(function (r) { return r.json(); })
      .then(function () { pollOnce(); })
      .catch(function () { alert("Could not update temperature threshold."); })
      .finally(function () { btn.disabled = false; });
  });

  pollOnce();
  pollTimer = setInterval(pollOnce, 1000);
})();

)SAFEHALO_ASSET";

#endif // SAFEHALO_DASHBOARD_ASSETS_H
