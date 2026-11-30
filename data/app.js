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
