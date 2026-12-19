import * as Crypto from 'expo-crypto';

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

/** Short random id. Short on purpose: entry ids travel inside the QR code. */
export function createId(): string {
  return toHex(Crypto.getRandomBytes(6));
}

export async function createSalt(): Promise<string> {
  return toHex(await Crypto.getRandomBytesAsync(16));
}

export function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}
