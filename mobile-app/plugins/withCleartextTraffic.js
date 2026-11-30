const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Enable HTTP cleartext requests so the standalone APK can connect directly
 * to the helmet's offline Wi-Fi AP at http://192.168.4.1 without HTTPS.
 */
module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, (modConfig) => {
    const app = modConfig.modResults.manifest.application?.[0];
    if (app && app.$) {
      app.$['android:usesCleartextTraffic'] = 'true';
    }
    return modConfig;
  });
};
