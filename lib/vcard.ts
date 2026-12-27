import type { ProfileData } from '@/types';

/** vCard values use backslashes to mark commas, semicolons and new lines. */
const escape = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/**
 * A vCard 3.0 contact. Phones understand it without this app, so a tap can offer to save
 * the person straight into the Contacts app.
 */
export function buildVCard(profile: Pick<
  ProfileData,
  'fullName' | 'title' | 'workplace' | 'address' | 'email' | 'phone'
>): string {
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
    'NOTE:Shared with Connect Now',
    'END:VCARD',
  ];
  return `${lines.filter(Boolean).join('\r\n')}\r\n`;
}
