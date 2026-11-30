# SafeHalo — Full Firebase Realtime Database (RTDB) Guide

This guide walks you through connecting your **NodeMCU ESP8266** and the **Supervisor App** ([index.html](index.html)) to **Firebase Realtime Database**, while keeping the local `SAFEHALO-UNIT01` (`http://192.168.4.1`) offline dashboard working as a backup.

---

## Step 1 — Create Firebase Project & Realtime Database

1. Go to the Firebase Console (`https://console.firebase.google.com`) and sign in with your Google account.
2. Click **Create a project** (or **Add project**), name it e.g. `safehalo-demo`, disable Google Analytics (not needed), and click **Create project**.
3. In the left sidebar, open **Build → Realtime Database**.
4. Click **Create Database**.
5. Choose a database location (for India, **Singapore (`asia-southeast1`)** usually gives the lowest latency; US Central also works).
6. Select **Start in test mode** and click **Enable**.
7. At the top of the **Data** tab, copy your **Database URL**:
   - Example (US): `https://safehalo-demo-default-rtdb.firebaseio.com`
   - Example (Asia): `https://safehalo-demo-default-rtdb.asia-southeast1.firebasedatabase.app`
   - **Important:** Do **not** include a trailing `/` at the end of the URL.

---

## Step 2 — Set Safe Prototype Database Rules

Test mode expires after 30 days and allows anyone to write anywhere. Restrict access specifically to the `/safehalo` path for your demo:

1. In Firebase Console → **Realtime Database → Rules**, replace the rules with:
   ```json
   {
     "rules": {
       "safehalo": {
         ".read": true,
         ".write": true
       }
     }
   }
   ```
2. Click **Publish**.

> **Security note:** Public `.read`/`.write` on `/safehalo` is for your school prototype demonstration only. Do not store personal worker names, phone numbers, or sensitive data there, and disable or lock the rules after your 2 December 2026 submission.

---

## Step 3 — Configure NodeMCU Wi-Fi & Firebase URL (`Secrets.h`)

Open `firmware/SafeHalo/Secrets.h` and fill in your **2.4 GHz** Wi-Fi router or phone hotspot credentials and your Firebase URL:

```cpp
#define SAFEHALO_AP_SSID       "SAFEHALO-UNIT01"
#define SAFEHALO_AP_PASSWORD   "SafeHalo#2026"

#define SAFEHALO_STA_SSID      "Your_2.4GHz_WiFi_Name"
#define SAFEHALO_STA_PASSWORD  "Your_WiFi_Password"
#define SAFEHALO_FIREBASE_URL  "https://your-project-default-rtdb.firebaseio.com"
#define SAFEHALO_FIREBASE_AUTH ""
#define SAFEHALO_FIREBASE_PATH "/safehalo/unit01"
```

### Important Wi-Fi Checks
- **ESP8266 supports 2.4 GHz Wi-Fi only** (it cannot see 5 GHz-only networks). If you use a phone hotspot, make sure its AP Band is set to **2.4 GHz**.
- Leave `SAFEHALO_FIREBASE_AUTH` as `""` when using the `/safehalo` rules from Step 2.
- Never commit or screenshot `Secrets.h` in your final submission report.

---

## Step 4 — Upload Firmware & Verify Firebase Data

1. Keep battery, `MT3608`, and unverified power parts disconnected (USB power only).
2. Upload `firmware/SafeHalo/SafeHalo.ino` to your NodeMCU (`NodeMCU 1.0 (ESP-12E Module)`, `COM4`).
3. Open **Serial Monitor** at **115200 baud** and check for:
   - `[OK] Wi-Fi AP active: SSID=SAFEHALO-UNIT01 | URL=http://192.168.4.1`
   - `[INFO] Connecting Wi-Fi STA to: ...`
   - `[OK] Wi-Fi STA connected, IP=...`
   - `[OK] Firebase RTDB sync enabled -> https://...`
4. Open **Firebase Console → Realtime Database → Data** in your browser. Within ~5 seconds you should see:
   - `safehalo/unit01/status` updating live (`temperature_c`, `pressure_hpa`, `mpu6050`, `alerts`, `actuators`, `uptime_seconds`).
   - `safehalo/unit01/events` containing boot and sensor/connection events.

---

## Step 5 — Open the Supervisor App

### Option A: Directly on your Windows PC
1. Open `supervisor-app/index.html` in Chrome or Edge.
2. Paste your **Realtime Database URL** (from Step 1), keep Device Path `/safehalo/unit01`, leave Auth blank, and click **Connect to Firebase RTDB**.

### Option B: On Your Phone Browser (Same Wi-Fi)
1. On your Windows PC inside `C:\Users\Burhan\Documents\SafeHalo\supervisor-app`, run:
   ```powershell
   C:\Python313\python.exe -m http.server 8080
   ```
2. Find your PC's local IP (`ipconfig` → e.g. `192.168.1.25`), and on your phone browser open `http://<PC-IP>:8080`.
3. Enter your Firebase RTDB URL and click **Connect to Firebase RTDB** (it saves in `localStorage` so you don't have to re-type it).

---

## Step 6 — End-to-End Verification Checklist

1. **Live Telemetry:** Confirm `Firebase Live` green pill, advancing `Device Uptime`, live `BMP280` temperature/pressure (`Humidity: Unavailable (BMP280)`), `MPU6050` motion state, and `MAX30102: Sensor not connected - optional module`.
2. **Helmet SOS → Firebase → App:** Press the red SOS button on the helmet. Confirm the helmet flashes Red + sounds SOS tone, and the **SOS ACTIVE** banner appears on the Supervisor App within ~1–3 seconds.
3. **App → Firebase → Helmet Acknowledge:** Tap **Acknowledge SOS** in the Supervisor App. Within ~3 seconds, the NodeMCU polls `/safehalo/unit01/commands/sos_ack.json`, clears SOS (helmet LED returns to Green, buzzer stops), and resets `sos_ack` to `false`.
4. **Offline Backup Check:** Turn off your router/hotspot temporarily and confirm the helmet still works locally (SOS alarm still triggers) and `http://192.168.4.1` on `SAFEHALO-UNIT01` still works without internet.

---

## Troubleshooting

- **`Wi-Fi STA` never connects:** Double-check SSID/password spelling in `Secrets.h` and confirm the hotspot/router is **2.4 GHz** (not 5 GHz-only).
- **HTTP `401` / `403` in Firebase:** Check Step 2 Rules (`"safehalo": { ".read": true, ".write": true }`) and make sure you clicked **Publish**.
- **HTTP `-1` / connection failed:** Verify `SAFEHALO_FIREBASE_URL` starts with `https://` and has **no** trailing `/`, and confirm the router/hotspot actually has internet access.
