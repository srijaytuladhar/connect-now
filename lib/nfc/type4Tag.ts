/**
 * Makes the phone answer like an NFC Forum Type 4 tag, which any NFC reader understands.
 * The reader sends short commands (APDUs): select the application, select a file, read bytes.
 */

const OK = [0x90, 0x00];
const NOT_FOUND = [0x6a, 0x82];
const BAD_OFFSET = [0x6b, 0x00];
const UNKNOWN_COMMAND = [0x6d, 0x00];

const NDEF_APPLICATION = [0xd2, 0x76, 0x00, 0x00, 0x85, 0x01, 0x01];
const CAPABILITY_FILE_ID = 0xe103;
const NDEF_FILE_ID = 0xe104;

// Describes the tag: version 2.0, 255 bytes per read, one read-only NDEF file.
const CAPABILITY_FILE = new Uint8Array([
  0x00, 0x0f, 0x20, 0x00, 0xff, 0x00, 0xff,
  0x04, 0x06, NDEF_FILE_ID >> 8, NDEF_FILE_ID & 0xff, 0x7f, 0xff, 0x00, 0xff,
]);

export interface Type4Tag {
  respond: (command: Uint8Array) => number[];
  /** Call when the reader moves away, so the next tap starts clean. */
  reset: () => void;
}

export function createType4Tag(ndefFile: Uint8Array, onRead: () => void): Type4Tag {
  let selected: Uint8Array | null = null;
  let applicationSelected = false;
  let reported = false;

  const reset = () => {
    selected = null;
    applicationSelected = false;
    reported = false;
  };

  const respond = (command: Uint8Array): number[] => {
    const [cla, instruction, p1, p2] = command;
    if (command.length < 4 || cla !== 0x00) return UNKNOWN_COMMAND;

    // SELECT
    if (instruction === 0xa4) {
      const data = command.slice(5, 5 + command[4]);
      if (p1 === 0x04) {
        const matches =
          data.length === NDEF_APPLICATION.length &&
          NDEF_APPLICATION.every((byte, i) => data[i] === byte);
        applicationSelected = matches;
        selected = null;
        return matches ? OK : NOT_FOUND;
      }
      const fileId = (data[0] << 8) | data[1];
      if (!applicationSelected) return NOT_FOUND;
      if (fileId === CAPABILITY_FILE_ID) selected = CAPABILITY_FILE;
      else if (fileId === NDEF_FILE_ID) selected = ndefFile;
      else return NOT_FOUND;
      return OK;
    }

    // READ BINARY
    if (instruction === 0xb0) {
      if (!selected) return NOT_FOUND;
      const offset = (p1 << 8) | p2;
      if (offset >= selected.length) return BAD_OFFSET;
      const wanted = command[4] || 256;
      const chunk = selected.slice(offset, offset + wanted);
      if (selected === ndefFile && offset + chunk.length >= ndefFile.length && !reported) {
        reported = true;
        onRead();
      }
      return [...chunk, ...OK];
    }

    return UNKNOWN_COMMAND;
  };

  return { respond, reset };
}
