import { Platform } from 'react-native';
import { buildNdefFile } from '@/lib/nfc/ndef';
import { hasNativeModule, loadEmulator, NEEDS_BUILD } from '@/lib/nfc/native';
import { createType4Tag } from '@/lib/nfc/type4Tag';
import type { ShareChannel } from '@/lib/share/types';

/** Phone to phone: this phone acts as an NFC tag that the other phone reads. Android only. */
export const nfcChannel: ShareChannel = {
  id: 'nfc',

  unavailableReason: async () => {
    if (Platform.OS !== 'android') return 'Sending by NFC works only on Android phones';
    if (!hasNativeModule('NativeHCEModule')) return NEEDS_BUILD;
    const capabilities = await loadEmulator().getCapabilities();
    if (!capabilities.hceSupported) return 'This phone cannot send by NFC';
    if (!capabilities.nfcEnabled) return 'Turn on NFC in your phone settings, then try again';
    return null;
  },

  share: async (payload, { signal, onSent }) => {
    const tag = createType4Tag(buildNdefFile(payload), onSent);
    const session = await loadEmulator().beginSession(
      {
        onApdu: ({ command }) => tag.respond(command),
        onReaderLost: () => tag.reset(),
      },
      { signal },
    );
    await session.startEmulation();
  },
};
