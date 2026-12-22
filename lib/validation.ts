import { z } from 'zod';
import { isIsoDate, toIsoDate } from '@/lib/dates';

/** Length limits keep the QR code small enough to scan. */
export const LIMITS = {
  name: 80,
  title: 100,
  address: 200,
  organisation: 100,
  description: 300,
  years: 80,
  email: 120,
  phone: 24,
  entries: 20,
  password: 128,
} as const;

const required = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

const optional = (label: string, max: number) =>
  z.string().trim().max(max, `${label} must be ${max} characters or fewer`);

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .pipe(z.email('Enter a valid email address'));

const isEmail = (value: string) => z.email().safeParse(value).success;

/** Digits with the usual separators and an optional leading +. */
export const isPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').length;
  return /^\+?[\d\s().-]+$/.test(value) && digits >= 7 && digits <= 15;
};

export const signUpSchema = z
  .object({
    email,
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(LIMITS.password, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const logInSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const basicInfoSchema = z.object({
  fullName: required('Full name', LIMITS.name),
  title: required('Title', LIMITS.title),
  address: optional('Address', LIMITS.address),
  workplace: optional('Workplace', LIMITS.organisation),
  // Both may be left empty, but what is typed must look right.
  email: optional('Email', LIMITS.email).refine(
    (value) => value === '' || isEmail(value),
    'Enter a valid email address',
  ),
  phone: optional('Phone number', LIMITS.phone).refine(
    (value) => value === '' || isPhone(value),
    'Enter a valid phone number (7 to 15 digits)',
  ),
  // Kept as text while editing; empty means "not given".
  yearsOfExperience: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' || (/^\d{1,2}(\.\d)?$/.test(value) && Number(value) <= LIMITS.years),
      `Enter a number from 0 to ${LIMITS.years}`,
    ),
});

const dateRange = {
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().nullable(),
  current: z.boolean(),
};

function checkDateRange(
  value: { startDate: string; endDate: string | null; current: boolean },
  ctx: z.RefinementCtx,
) {
  const real = (date: string) => isIsoDate(date) && date >= '1900-01-01';
  if (value.startDate && !real(value.startDate)) {
    ctx.addIssue({ code: 'custom', path: ['startDate'], message: 'Enter a valid date' });
  } else if (value.startDate > toIsoDate(new Date())) {
    ctx.addIssue({
      code: 'custom',
      path: ['startDate'],
      message: 'Start date cannot be in the future',
    });
  }
  if (value.current) return;
  if (!value.endDate) {
    ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date is required' });
  } else if (!real(value.endDate)) {
    ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'Enter a valid date' });
  } else if (value.startDate && value.endDate < value.startDate) {
    ctx.addIssue({
      code: 'custom',
      path: ['endDate'],
      message: 'End date cannot be before the start date',
    });
  }
}

export const educationSchema = z
  .object({
    institution: required('Institution', LIMITS.organisation),
    degree: required('Degree or qualification', LIMITS.organisation),
    ...dateRange,
  })
  .superRefine(checkDateRange);

export const experienceSchema = z
  .object({
    company: required('Company', LIMITS.organisation),
    jobTitle: required('Job title', LIMITS.organisation),
    description: optional('Description', LIMITS.description),
    ...dateRange,
  })
  .superRefine(checkDateRange);

export type SignUpValues = z.infer<typeof signUpSchema>;
export type LogInValues = z.infer<typeof logInSchema>;
export type BasicInfoValues = z.infer<typeof basicInfoSchema>;
export type EducationValues = z.infer<typeof educationSchema>;
export type ExperienceValues = z.infer<typeof experienceSchema>;
