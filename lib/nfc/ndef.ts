/** NDEF is the standard data format on NFC tags. This app uses a single record of its own type. */
export const PROFILE_MIME_TYPE = 'application/vnd.profileshare+json';

const TNF_MIME = 0x02;
const SHORT_RECORD = 0x10;

/** Largest file a Type 4 tag can describe. */
export const MAX_NDEF_FILE_BYTES = 0x7fff;

/** Phones read this type without any app: Android offers to save it to the Contacts app. */
export const VCARD_MIME_TYPE = 'text/vcard';

const encoder = new TextEncoder();

/** One record: a MIME type and its data. The flags say where it sits in the message. */
function mimeRecord(mime: string, data: string, first: boolean, last: boolean): number[] {
  const type = encoder.encode(mime);
  const payload = encoder.encode(data);
  const short = payload.length < 256;
  const size = payload.length;
  const flags =
    (first ? 0x80 : 0) | (last ? 0x40 : 0) | (short ? SHORT_RECORD : 0) | TNF_MIME;

  return [
    flags,
    type.length,
    ...(short
      ? [size]
      : [(size >>> 24) & 0xff, (size >>> 16) & 0xff, (size >>> 8) & 0xff, size & 0xff]),
    ...type,
    ...payload,
  ];
}

/**
 * Builds the tag's data file: a two-byte length followed by the NDEF message. With a vCard,
 * it comes first, because a phone without the app acts on the first record. This app finds
 * its own record wherever it is.
 */
export function buildNdefFile(json: string, vcard?: string): Uint8Array {
  const records = vcard
    ? [...mimeRecord(VCARD_MIME_TYPE, vcard, true, false), ...mimeRecord(PROFILE_MIME_TYPE, json, false, true)]
    : mimeRecord(PROFILE_MIME_TYPE, json, true, true);

  if (records.length + 2 > MAX_NDEF_FILE_BYTES) {
    throw new Error('Profile is too large to send by NFC');
  }

  const file = new Uint8Array(records.length + 2);
  file.set([records.length >> 8, records.length & 0xff, ...records]);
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
