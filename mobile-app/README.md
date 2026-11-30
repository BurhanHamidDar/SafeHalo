# SafeHalo Supervisor Mobile App (React Native + Expo)

React Native + Expo mobile app supporting **both**:
1. **Firebase Cloud Mode** (via Firebase Realtime Database `/safehalo/unit01`)
2. **Local AP Mode** (direct connection to `SAFEHALO-UNIT01` at `http://192.168.4.1` with zero internet)

## Run in Expo Go (Recommended for Quick Phone Demo)

1. Install **Expo Go** on your Android/iOS phone from the Play Store / App Store.
2. Make sure your phone and PC are on the same Wi-Fi (or start a tunnel):
   ```powershell
   cd C:\Users\Burhan\Documents\SafeHalo\mobile-app
   npx expo start
   ```
3. Scan the QR code with **Expo Go** on your phone.
4. Or test with a USB-connected Android phone (`adb`):
   ```powershell
   npx expo start --android
   ```

## Build Standalone APK (Optional, via EAS Build)

```powershell
cd C:\Users\Burhan\Documents\SafeHalo\mobile-app
eas build -p android --profile preview
```
