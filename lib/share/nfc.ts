import { Platform } from 'react-native';
import { buildNdefFile } from '@/lib/nfc/ndef';
import { hasNativeModule, loadEmulator, NEEDS_BUILD } from '@/lib/nfc/native';
import { createType4Tag } from '@/lib/nfc/type4Tag';
import { buildVCard } from '@/lib/vcard';
import type { ShareChannel } from '@/lib/share/types';

/** The vCard for a share payload, or nothing if it cannot be read. */
function vCardFrom(payload: string): string | undefined {
  try {
    const { profile } = JSON.parse(payload) as { profile: Parameters<typeof buildVCard>[0] };
    return buildVCard(profile);
  } catch {
    return undefined;
  }
}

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
    // The contact card goes first, so a phone without this app can still save the person.
    const tag = createType4Tag(buildNdefFile(payload, vCardFrom(payload)), onSent);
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
