#ifndef SAFEHALO_SECRETS_EXAMPLE_H
#define SAFEHALO_SECRETS_EXAMPLE_H

// Local Wi-Fi Access Point (always available offline for direct supervisor connection)
#define SAFEHALO_AP_SSID       "SAFEHALO-UNIT01"
#define SAFEHALO_AP_PASSWORD   "ChangeMe2026"

// Optional Wi-Fi Station + Firebase Realtime Database sync
// Leave SAFEHALO_STA_SSID or SAFEHALO_FIREBASE_URL empty ("") to stay offline AP-only.
#define SAFEHALO_STA_SSID      ""
#define SAFEHALO_STA_PASSWORD  ""
#define SAFEHALO_FIREBASE_URL  ""   // e.g. "https://your-project-default-rtdb.firebaseio.com"
#define SAFEHALO_FIREBASE_AUTH ""   // optional RTDB secret or auth token
#define SAFEHALO_FIREBASE_PATH "/safehalo/unit01"

#endif // SAFEHALO_SECRETS_EXAMPLE_H
