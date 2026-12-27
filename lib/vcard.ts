import type { ProfileData } from '@/types';

/** vCard values use backslashes to mark commas, semicolons and new lines. */
const escape = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/**
 * A vCard 3.0 contact. Phones understand it without this app, so a tap can offer to save
 * the person straight into the Contacts app.
 */
export type VCardFields = Pick<
  ProfileData,
  'fullName' | 'title' | 'workplace' | 'address' | 'email' | 'phone'
>;

/** The name of the extra line that carries the rest of the profile for this app. */
const EXTRA_PROPERTY = 'X-CONNECTNOW';

export function buildVCard(
  profile: VCardFields,
  options: { note?: boolean; extra?: string } = {},
): string {
  const { note = true, extra } = options;
  const name = profile.fullName.trim();
  const words = name.split(/\s+/);
  const family = words.length > 1 ? words[words.length - 1] : '';
  const given = words.length > 1 ? words.slice(0, -1).join(' ') : name;

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escape(family)};${escape(given)};;;`,
    `FN:${escape(name)}`,
    profile.title ? `TITLE:${escape(profile.title)}` : '',
    profile.workplace ? `ORG:${escape(profile.workplace)}` : '',
    profile.phone ? `TEL;TYPE=CELL:${escape(profile.phone)}` : '',
    profile.email ? `EMAIL;TYPE=INTERNET:${escape(profile.email)}` : '',
    profile.address ? `ADR;TYPE=WORK:;;${escape(profile.address)};;;;` : '',
    note ? 'NOTE:Shared with Connect Now' : '',
    // Contacts apps skip lines they do not know, so only this app reads it.
    extra ? `${EXTRA_PROPERTY}:${escape(extra)}` : '',
    'END:VCARD',
  ];
  return `${lines.filter(Boolean).join('\r\n')}\r\n`;
}

const unescape = (value: string) =>
  value.replace(/\\([\\;,nN])/g, (_match, char: string) => (char === 'n' || char === 'N' ? '\n' : char));

export interface ParsedVCard extends Partial<VCardFields> {
  fullName: string;
  /** The text of this app's extra line, when the card has one. */
  extra?: string;
}

/** Reads the basics of a vCard (any app's, not only this one's). Null if it is not one. */
export function parseVCard(text: string): ParsedVCard | null {
  // A long line may be split, with the next line starting with a space or tab.
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  if (!/^BEGIN:VCARD$/i.test(lines[0]?.trim() ?? '')) return null;

  const result: Partial<ParsedVCard> = {};
  let nameFromN = '';

  for (const line of lines.slice(1)) {
    const colon = line.indexOf(':');
    if (colon < 1) continue;
    const name = line.slice(0, colon).split(';')[0].toUpperCase().replace(/^ITEM\d+\./, '');
    const value = line.slice(colon + 1);

    // Only the first of each kind is used, so a card with two numbers still reads cleanly.
    if (name === 'FN' && !result.fullName) result.fullName = unescape(value).trim();
    else if (name === 'N' && !nameFromN) {
      const [family = '', given = ''] = value.split(/(?<!\\);/);
      nameFromN = `${unescape(given)} ${unescape(family)}`.trim();
    } else if (name === 'TITLE' && !result.title) result.title = unescape(value).trim();
    else if (name === 'ORG' && !result.workplace) {
      result.workplace = value
        .split(/(?<!\\);/)
        .map((part) => unescape(part).trim())
        .filter(Boolean)
        .join(', ');
    } else if (name === 'TEL' && !result.phone) result.phone = unescape(value).trim();
    else if (name === 'EMAIL' && !result.email) result.email = unescape(value).trim();
    else if (name === 'ADR' && !result.address) {
      result.address = value
        .split(/(?<!\\);/)
        .map((part) => unescape(part).trim())
        .filter(Boolean)
        .join(', ');
    } else if (name === EXTRA_PROPERTY && !result.extra) result.extra = unescape(value);
  }

  const fullName = result.fullName || nameFromN;
  return fullName ? { ...result, fullName } : null;
}
