/**
 * Loads the NFC libraries only where their native code exists. Both throw as soon as they
 * are imported without it (for example in Expo Go), so they must never be imported directly.
 */
import { Platform, TurboModuleRegistry } from 'react-native';

export const NEEDS_BUILD = 'NFC needs a development build of this app. It does not work in Expo Go.';

export function hasNativeModule(name: 'NfcManager' | 'NativeHCEModule'): boolean {
  return Platform.OS === 'android' && TurboModuleRegistry.get(name) !== null;
}

/** Reads tags. Check hasNativeModule('NfcManager') first. */
export function loadReader() {
  return require('react-native-nfc-manager') as typeof import('react-native-nfc-manager');
}

/** Acts as a tag. Check hasNativeModule('NativeHCEModule') first. */
export function loadEmulator() {
  const library =
    require('@icedevml/react-native-host-card-emulation') as typeof import('@icedevml/react-native-host-card-emulation');
  return library.default;
}
