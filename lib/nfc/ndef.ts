/** NDEF is the standard data format on NFC tags. This app uses a single record of its own type. */
export const PROFILE_MIME_TYPE = 'application/vnd.profileshare+json';

const TNF_MIME = 0x02;
const MESSAGE_BEGIN_AND_END = 0xc0;
const SHORT_RECORD = 0x10;

/** Largest file a Type 4 tag can describe. */
export const MAX_NDEF_FILE_BYTES = 0x7fff;

/** Builds the tag's data file: a two-byte length followed by the NDEF record. */
export function buildNdefFile(json: string): Uint8Array {
  const encoder = new TextEncoder();
  const type = encoder.encode(PROFILE_MIME_TYPE);
  const payload = encoder.encode(json);
  const short = payload.length < 256;
  const size = payload.length;

  const header = [
    MESSAGE_BEGIN_AND_END | (short ? SHORT_RECORD : 0) | TNF_MIME,
    type.length,
    ...(short
      ? [size]
      : [(size >>> 24) & 0xff, (size >>> 16) & 0xff, (size >>> 8) & 0xff, size & 0xff]),
  ];
  const messageLength = header.length + type.length + payload.length;
  if (messageLength + 2 > MAX_NDEF_FILE_BYTES) {
    throw new Error('Profile is too large to send by NFC');
  }

  const file = new Uint8Array(messageLength + 2);
  file.set([messageLength >> 8, messageLength & 0xff, ...header], 0);
  file.set(type, 2 + header.length);
  file.set(payload, 2 + header.length + type.length);
  return file;
}

/** The parts of a record as reported by the phone's NFC reader. */
export interface ReadRecord {
  tnf: number;
  type: number[] | string;
  payload: number[];
}

/** Returns the profile JSON from a tag, or null if the tag was not written by this app. */
export function findProfileJson(records: readonly ReadRecord[]): string | null {
  const record = records.find(
    ({ tnf, type }) =>
      tnf === TNF_MIME &&
      (typeof type === 'string' ? type : String.fromCharCode(...type)) === PROFILE_MIME_TYPE,
  );
  return record ? new TextDecoder().decode(new Uint8Array(record.payload)) : null;
}
