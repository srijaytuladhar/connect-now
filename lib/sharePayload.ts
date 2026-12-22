import { z } from 'zod';
import { isIsoDate, sortNewestFirst } from '@/lib/dates';
import { LIMITS } from '@/lib/validation';
import type { Profile, ProfileData, SharePayload } from '@/types';

/** Above this a QR code gets dense and harder to scan from a phone screen. */
export const WARN_BYTES = 1200;
/** Capacity of the largest QR code at error correction level L. */
export const MAX_BYTES = 2953;

const text = (max: number) => z.string().max(max);
const requiredText = (max: number) => z.string().trim().min(1).max(max);
const isoDate = z.string().refine(isIsoDate);

const period = {
  id: requiredText(64),
  startDate: isoDate,
  endDate: isoDate.nullable(),
  current: z.boolean(),
};

// Scanned data comes from outside, so every field is checked. Unknown keys are dropped.
const profileSchema = z.object({
  fullName: requiredText(LIMITS.name),
  title: requiredText(LIMITS.title),
  address: text(LIMITS.address),
  workplace: text(LIMITS.organisation),
  // Optional: codes made before these fields existed are still read.
  email: text(LIMITS.email).optional(),
  phone: text(LIMITS.phone).optional(),
  yearsOfExperience: z.number().min(0).max(LIMITS.years).nullable(),
  education: z
    .array(
      z.object({
        ...period,
        institution: requiredText(LIMITS.organisation),
        degree: requiredText(LIMITS.organisation),
      }),
    )
    .max(LIMITS.entries),
  experience: z
    .array(
      z.object({
        ...period,
        company: requiredText(LIMITS.organisation),
        jobTitle: requiredText(LIMITS.organisation),
        description: text(LIMITS.description).optional(),
      }),
    )
    .max(LIMITS.entries),
  updatedAt: text(40),
});

const payloadSchema = z.object({ v: z.literal(1), profile: profileSchema });

/** Copies only the fields meant to be shared, so account data can never slip in. */
export function toSharePayload(profile: Profile): SharePayload {
  return {
    v: 1,
    profile: {
      fullName: profile.fullName,
      title: profile.title,
      address: profile.address,
      workplace: profile.workplace,
      ...(profile.email ? { email: profile.email } : {}),
      ...(profile.phone ? { phone: profile.phone } : {}),
      yearsOfExperience: profile.yearsOfExperience,
      education: profile.education.map((e) => ({
        id: e.id,
        institution: e.institution,
        degree: e.degree,
        startDate: e.startDate,
        endDate: e.endDate,
        current: e.current,
      })),
      experience: profile.experience.map((e) => ({
        id: e.id,
        company: e.company,
        jobTitle: e.jobTitle,
        // Left out when empty, to keep the QR code small.
        ...(e.description ? { description: e.description } : {}),
        startDate: e.startDate,
        endDate: e.endDate,
        current: e.current,
      })),
      updatedAt: profile.updatedAt,
    },
  };
}

export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

export interface EncodedShare {
  data: string;
  bytes: number;
  size: 'ok' | 'large' | 'too-large';
}

export function encodeSharePayload(profile: Profile): EncodedShare {
  const data = JSON.stringify(toSharePayload(profile));
  const bytes = utf8ByteLength(data);
  const size = bytes > MAX_BYTES ? 'too-large' : bytes > WARN_BYTES ? 'large' : 'ok';
  return { data, bytes, size };
}

export type DecodeResult = { ok: true; profile: ProfileData } | { ok: false; error: string };

const NOT_OURS = 'This QR code is not a Connect Now code.';

export function decodeSharePayload(raw: string): DecodeResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, error: NOT_OURS };
  }

  if (typeof json !== 'object' || json === null || !('v' in json) || !('profile' in json)) {
    return { ok: false, error: NOT_OURS };
  }
  if (json.v !== 1) {
    return {
      ok: false,
      error: 'This code was made by a different version of the app. Update the app and try again.',
    };
  }

  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, error: 'This profile code is damaged or incomplete.' };
  }

  const { profile } = parsed.data;
  return {
    ok: true,
    profile: {
      ...profile,
      education: sortNewestFirst(profile.education),
      experience: sortNewestFirst(profile.experience),
    },
  };
}
