(function () {
  var pollTimer = null;
  var lastDataAt = 0;
  var lastUptime = null;
  var lastUptimeChangedAt = 0;
  var lastSosActive = false;

  function $(id) { return document.getElementById(id); }

  function loadSavedConfig() {
    var defaultUrl = "https://safe-halo-e6acb-default-rtdb.asia-southeast1.firebasedatabase.app";
    $("rtdb-url").value = localStorage.getItem("safehalo_rtdb_url") || defaultUrl;
    $("rtdb-path").value = localStorage.getItem("safehalo_rtdb_path") || "/safehalo/unit01";
    $("rtdb-auth").value = localStorage.getItem("safehalo_rtdb_auth") || "";
  }

  function getConfig() {
    var base = ($("rtdb-url").value || "").trim().replace(/\/+$/, "");
    var path = ($("rtdb-path").value || "/safehalo/unit01").trim();
    if (!path.startsWith("/")) path = "/" + path;
    var auth = ($("rtdb-auth").value || "").trim();
    return { base: base, path: path, auth: auth };
  }

  function endpoint(cfg, suffix) {
    var url = cfg.base + cfg.path + suffix + ".json";
    if (cfg.auth) url += "?auth=" + encodeURIComponent(cfg.auth);
    return url;
  }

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
    return st ? st.replace(/_/g, " ") : "Unknown";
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

  function renderUnit(unit) {
    var data = (unit && unit.status) || null;
    if (!data) {
      $("active-alerts").textContent = "Connected to Firebase RTDB, waiting for helmet data at this path...";
      return;
    }

    lastDataAt = Date.now();
    var dev = data.device || {};
    if (dev.uptime_seconds !== lastUptime) {
      lastUptime = dev.uptime_seconds;
      lastUptimeChangedAt = lastDataAt;
    }

    var stale = (lastDataAt - lastUptimeChangedAt) > 12000;
    var pill = $("conn-pill");
    if (stale) {
      pill.textContent = "Device offline / stale";
      pill.className = "conn-pill conn-lost";
      $("link-age").textContent = "Stale (" + Math.round((lastDataAt - lastUptimeChangedAt) / 1000) + "s)";
    } else {
      pill.textContent = "Firebase Live";
      pill.className = "conn-pill conn-ok";
      $("link-age").textContent = "Live";
    }

    $("uptime").textContent = formatUptime(dev.uptime_seconds);
    $("fw-version").textContent = "v" + (dev.firmware_version || "--");

    var alerts = data.alerts || {};
    var lvl = alerts.overall_level || "unknown";
    var badge = $("overall-badge");
    badge.textContent = lvl.replace(/_/g, " ").toUpperCase();
    badge.className = "state-badge state-" + lvl;

    var sosBanner = $("sos-banner");
    if (alerts.sos_active) {
      sosBanner.classList.remove("hidden");
      if (!lastSosActive && navigator.vibrate) {
        navigator.vibrate([250, 100, 250]);
      }
    } else {
      sosBanner.classList.add("hidden");
    }
    lastSosActive = !!alerts.sos_active;

    var activeList = alerts.active_alerts || [];
    $("active-alerts").textContent = activeList.length > 0
      ? "Active alerts: " + activeList.join(" | ")
      : "No active warnings. Firebase sync active.";

    var bme = (data.sensors && data.sensors.bme280) || {};
    setChip($("env-status"), formatStatusLabel(bme.status), statusKind(bme.status));
    $("env-model").textContent = bme.sensor_model && bme.sensor_model !== "none" ? bme.sensor_model : "Not detected";
    $("env-temp").textContent = fmtNum(bme.temperature_c, 2, "C");
    $("env-hum").textContent = bme.sensor_model === "BMP280"
      ? "Unavailable (BMP280)"
      : fmtNum(bme.humidity_percent, 1, "%");
    $("env-press").textContent = fmtNum(bme.pressure_hpa, 2, "hPa");

    var mpu = (data.sensors && data.sensors.mpu6050) || {};
    setChip($("mpu-status"), formatStatusLabel(mpu.status), statusKind(mpu.status));
    $("mpu-state").textContent = mpu.motion_state || "Unavailable";
    $("mpu-mag").textContent = fmtNum(mpu.accel_magnitude_g, 2, "g");
    $("mpu-accel").textContent = (mpu.accel_x_g !== null && mpu.accel_x_g !== undefined)
      ? mpu.accel_x_g.toFixed(2) + ", " + mpu.accel_y_g.toFixed(2) + ", " + mpu.accel_z_g.toFixed(2) + " g"
      : "Unavailable";
    $("mpu-gyro").textContent = (mpu.gyro_x_dps !== null && mpu.gyro_x_dps !== undefined)
      ? mpu.gyro_x_dps.toFixed(1) + ", " + mpu.gyro_y_dps.toFixed(1) + ", " + mpu.gyro_z_dps.toFixed(1) + " dps"
      : "Unavailable";
    $("mpu-cal").textContent = mpu.calibrated ? "Calibrated" : "Uncalibrated";

    var mx = (data.sensors && data.sensors.max30102) || {};
    setChip($("max-status"), formatStatusLabel(mx.status), statusKind(mx.status));
    $("max-quality").textContent = mx.status === "not_connected"
      ? "Sensor not connected - optional module"
      : formatStatusLabel(mx.signal_quality || mx.status);
    $("max-hr").textContent = mx.measurement_valid ? fmtNum(mx.heart_rate_bpm, 0, "bpm") : "Unavailable";
    $("max-spo2").textContent = mx.measurement_valid ? fmtNum(mx.spo2_percent, 0, "%") : "Unavailable";

    var act = data.actuators || {};
    $("act-led").textContent = (act.led_state || "unknown").replace(/_/g, " ");
    $("act-buzzer").textContent = act.buzzer_active ? "ACTIVE" : "Off";
    var fansOn = !!(act.fan_1_on || act.fan_2_on);
    $("act-fans").textContent = fansOn ? "ON (Auto Caution)" : "Off (Auto on caution)";

    renderEvents(unit.events);
  }

  function renderEvents(evWrap) {
    var list = $("events-list");
    var events = (evWrap && evWrap.events) || [];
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

  function pollOnce() {
    var cfg = getConfig();
    if (!cfg.base) return;
    fetch(endpoint(cfg, ""), { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (unit) {
        setChip($("cfg-status"), "Connected", "chip-ok");
        renderUnit(unit);
      })
      .catch(function (err) {
        setChip($("cfg-status"), "Error", "chip-err");
        var pill = $("conn-pill");
        pill.textContent = "Firebase unreachable";
        pill.className = "conn-pill conn-lost";
        $("active-alerts").textContent = "Failed to fetch Firebase RTDB (" + err.message + ").";
      });
  }

  function startPolling() {
    var cfg = getConfig();
    if (!cfg.base) {
      alert("Please enter your Firebase Realtime Database URL.");
      return;
    }
    localStorage.setItem("safehalo_rtdb_url", cfg.base);
    localStorage.setItem("safehalo_rtdb_path", cfg.path);
    localStorage.setItem("safehalo_rtdb_auth", cfg.auth);

    if (pollTimer) clearInterval(pollTimer);
    pollOnce();
    pollTimer = setInterval(pollOnce, 2000);
  }

  $("connect-btn").addEventListener("click", startPolling);

  $("ack-sos-btn").addEventListener("click", function () {
    var cfg = getConfig();
    if (!cfg.base) return;
    var btn = $("ack-sos-btn");
    btn.disabled = true;
    btn.textContent = "Sending Ack...";
    fetch(endpoint(cfg, "/commands/sos_ack"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: "true"
    })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        setTimeout(pollOnce, 800);
      })
      .catch(function (err) {
        alert("Failed to send SOS acknowledgement to Firebase: " + err.message);
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = "Acknowledge SOS";
      });
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  loadSavedConfig();
  if ($("rtdb-url").value) {
    startPolling();
  }
})();
