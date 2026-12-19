import { Platform } from 'react-native';
import { findProfileJson } from '@/lib/nfc/ndef';
import { hasNativeModule, loadReader, NEEDS_BUILD } from '@/lib/nfc/native';

/** Why this phone cannot receive by NFC right now, or null when it can. */
export async function receiveUnavailableReason(): Promise<string | null> {
  if (Platform.OS !== 'android') return 'Receiving by NFC is only set up for Android phones';
  if (!hasNativeModule('NfcManager')) return NEEDS_BUILD;
  const { default: NfcManager } = loadReader();
  if (!(await NfcManager.isSupported())) return 'This phone does not have NFC';
  if (!(await NfcManager.isEnabled())) return 'Turn on NFC in your phone settings, then try again';
  return null;
}

/**
 * Waits for a tap and returns the profile JSON, or null if something else was tapped.
 * Rejects if the signal aborts or the read fails.
 */
export async function receiveOverNfc(signal: AbortSignal): Promise<string | null> {
  const { default: NfcManager, NfcTech, NfcAdapter } = loadReader();
  await NfcManager.start();
  if (signal.aborted) throw new Error('Cancelled');

  const cancel = () => void NfcManager.cancelTechnologyRequest();
  signal.addEventListener('abort', cancel);
  try {
    // Reader mode switches off this phone's own tag behaviour, so only one side can be the tag.
    await NfcManager.requestTechnology(NfcTech.Ndef, {
      isReaderModeEnabled: true,
      readerModeFlags: NfcAdapter.FLAG_READER_NFC_A | NfcAdapter.FLAG_READER_NFC_B,
    });
    const tag = await NfcManager.getTag();
    return findProfileJson(tag?.ndefMessage ?? []);
  } finally {
    signal.removeEventListener('abort', cancel);
    if (!signal.aborted) await NfcManager.cancelTechnologyRequest();
  }
}
