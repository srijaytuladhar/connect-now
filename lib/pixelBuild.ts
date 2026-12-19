/**
 * The pixels behind the loading animation: a small QR code whose squares fall into a pixel
 * version of a profile card. Both are SIZE pixels square, so every pixel has one place to go.
 */
import QRCode from 'qrcode';

export const SIZE = 21; // The width of the smallest QR code.

/** The dark squares of a real, small QR code, row by row. */
export function qrModules(seed: string): boolean[] {
  // Four characters always fit the smallest code, whatever the alphabet.
  const text = Array.from(seed).slice(0, 4).join('') || '?';
  const { data } = QRCode.create(text, { version: 1, errorCorrectionLevel: 'L' }).modules;
  return Array.from(data, (value) => value === 1);
}

export type Paint = 'header' | 'light' | 'body' | 'ink' | 'muted';

const within = (value: number, from: number, to: number) => value >= from && value <= to;

/** What colours the card at one pixel, or null for the rounded-off corners. */
export function cardPaint(column: number, row: number): Paint | null {
  const last = SIZE - 1;
  if ((column === 0 || column === last) && (row === 0 || row === last)) return null;

  if (row < 15) {
    const portrait = Math.hypot(column - 10, row - 4) <= 3.4;
    const name = within(row, 9, 10) && within(column, 4, 16);
    const title = row === 12 && within(column, 6, 14);
    return portrait || name || title ? 'light' : 'header';
  }

  // Three figures with a label under each.
  if (within(row, 16, 17) && [3, 10, 17].some((left) => within(column, left - 1, left))) return 'ink';
  if (row === 19 && [2, 9, 16].some((left) => within(column, left - 1, left + 2))) return 'muted';
  return 'body';
}
