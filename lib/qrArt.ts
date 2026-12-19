/**
 * Turns text into the shapes of a circular, rounded QR code. All numbers are in "modules",
 * one module being a single square of an ordinary QR code.
 */
import QRCode from 'qrcode';

export interface QrArt {
  /** Modules along each side of the square code inside the circle. */
  count: number;
  /** Width and height of the whole circle. */
  size: number;
  /** The data, as rounded vertical strokes. */
  modules: string;
  /** The three corner "eyes". Draw with the even-odd fill rule. */
  eyes: string;
  /** Lighter strokes that fill the circle around the code. They carry no data. */
  decoration: string;
  /** Radius of the hole left in the middle for a badge, or 0 when there is none. */
  badgeRadius: number;
}

/** How strongly the filler strokes show. Stronger ones start to confuse scanners. */
export const DECORATION_OPACITY = 0.34;
/** How much of the circle's width the square code takes. */
const CODE_SHARE = 0.69;
const DOT = 0.9;
const EYE = 7;
/** Above this many modules the code is too dense to give up any to a badge. */
const BADGE_LIMIT = 117;

const n = (value: number) => Math.round(value * 100) / 100;

function roundedRect(x: number, y: number, width: number, height: number, radius: number) {
  const r = n(Math.min(radius, width / 2, height / 2));
  const arc = (toX: number, toY: number) => `A${r} ${r} 0 0 1 ${n(toX)} ${n(toY)}`;
  return (
    `M${n(x + r)} ${n(y)}H${n(x + width - r)}${arc(x + width, y + r)}` +
    `V${n(y + height - r)}${arc(x + width - r, y + height)}` +
    `H${n(x + r)}${arc(x, y + height - r)}V${n(y + r)}${arc(x + r, y)}Z`
  );
}

/** A rounded vertical stroke covering rows `from` to `to` of one column. */
function stroke(column: number, from: number, to: number) {
  const inset = (1 - DOT) / 2;
  return roundedRect(column + inset, from + inset, DOT, to - from + DOT, DOT / 2);
}

/** A fixed, random-looking choice of cells, so the pattern does not move between renders. */
function scatter(column: number, row: number) {
  let hash = Math.imul(column + 101, 0x9e3779b1) ^ Math.imul(row + 211, 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
  return ((hash ^ (hash >>> 13)) >>> 0) % 100 < 46;
}

function encode(data: string) {
  // Medium error correction can absorb the badge. Large profiles use the sparser low level.
  try {
    const medium = QRCode.create(data, { errorCorrectionLevel: 'M' }).modules;
    if (medium.size <= BADGE_LIMIT) return { matrix: medium, badge: true };
  } catch {
    // Too much text for this level.
  }
  return { matrix: QRCode.create(data, { errorCorrectionLevel: 'L' }).modules, badge: false };
}

const inEye = (column: number, row: number, count: number) =>
  (column < EYE && row < EYE) ||
  (column >= count - EYE && row < EYE) ||
  (column < EYE && row >= count - EYE);

/** Throws if the text does not fit in any QR code. */
export function createQrArt(data: string): QrArt {
  const { matrix, badge } = encode(data);
  const count = matrix.size;
  const middle = count / 2;
  const badgeRadius = badge ? count * 0.1 : 0;

  const isDot = (column: number, row: number) =>
    matrix.data[row * count + column] === 1 &&
    !inEye(column, row, count) &&
    Math.hypot(column + 0.5 - middle, row + 0.5 - middle) >= badgeRadius;

  // Neighbours in a column are joined into one stroke.
  let modules = '';
  for (let column = 0; column < count; column++) {
    for (let row = 0; row < count; row++) {
      if (!isDot(column, row)) continue;
      const start = row;
      while (row + 1 < count && isDot(column, row + 1)) row++;
      modules += stroke(column, start, row);
    }
  }

  const eyes = [
    [0, 0],
    [count - EYE, 0],
    [0, count - EYE],
  ]
    .map(
      ([x, y]) =>
        roundedRect(x, y, EYE, EYE, 2.2) +
        roundedRect(x + 1, y + 1, EYE - 2, EYE - 2, 1.4) +
        roundedRect(x + 2, y + 2, EYE - 4, EYE - 4, 1),
    )
    .join('');

  const size = count / CODE_SHARE;
  const radius = size / 2;
  const reach = Math.ceil(radius - middle);
  const gap = 2; // Clear space, so scanners can find the edge of the code.
  const isFiller = (column: number, row: number) => {
    const nearCode =
      column >= -gap && column < count + gap && row >= -gap && row < count + gap;
    const outside = Math.hypot(column + 0.5 - middle, row + 0.5 - middle) > radius - 1.5;
    return !nearCode && !outside && scatter(column, row);
  };
  let decoration = '';
  for (let column = -reach; column < count + reach; column++) {
    for (let row = -reach; row < count + reach; row++) {
      if (!isFiller(column, row)) continue;
      const start = row;
      while (isFiller(column, row + 1)) row++;
      decoration += stroke(column, start, row);
    }
  }

  return { count, size, modules, eyes, decoration, badgeRadius };
}
