// Android setup needed to send a profile by NFC. Applies to development and release
// builds only; Expo Go ignores it.
const fs = require('fs');
const path = require('path');
const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
} = require('expo/config-plugins');

const SERVICE = 'com.itsecrnd.rtnhceandroid.HCEService';
// Standard id readers use to ask for an NFC Forum Type 4 (NDEF) tag.
const NDEF_AID = 'D2760000850101';

const AID_LIST = `<?xml version="1.0" encoding="utf-8"?>
<host-apdu-service xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/app_name"
  android:requireDeviceUnlock="true"
  android:requireDeviceScreenOn="true">
  <aid-group android:category="other" android:description="@string/app_name">
    <aid-filter android:name="${NDEF_AID}" />
  </aid-group>
</host-apdu-service>
`;

const withService = (config) =>
  withAndroidManifest(config, (cfg) => {
    const { manifest } = cfg.modResults;

    manifest['uses-feature'] = manifest['uses-feature'] ?? [];
    for (const name of ['android.hardware.nfc', 'android.hardware.nfc.hce']) {
      if (!manifest['uses-feature'].some((f) => f.$['android:name'] === name)) {
        // Not required, so phones without NFC can still install the app.
        manifest['uses-feature'].push({ $: { 'android:name': name, 'android:required': 'false' } });
      }
    }

    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    application.service = (application.service ?? []).filter(
      (s) => s.$['android:name'] !== SERVICE,
    );
    application.service.push({
      $: {
        'android:name': SERVICE,
        'android:exported': 'true',
        'android:enabled': 'true',
        'android:permission': 'android.permission.BIND_NFC_SERVICE',
      },
      'intent-filter': [
        {
          action: [
            { $: { 'android:name': 'android.nfc.cardemulation.action.HOST_APDU_SERVICE' } },
          ],
          category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
        },
      ],
      'meta-data': [
        {
          $: {
            'android:name': 'android.nfc.cardemulation.host_apdu_service',
            'android:resource': '@xml/aid_list',
          },
        },
      ],
    });
    return cfg;
  });

const withAidList = (config) =>
  withDangerousMod(config, [
    'android',
    (cfg) => {
      const dir = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'aid_list.xml'), AID_LIST);
      return cfg;
    },
  ]);

module.exports = function withNfcSharing(config) {
  config = AndroidConfig.Permissions.withPermissions(config, ['android.permission.NFC']);
  return withAidList(withService(config));
};
