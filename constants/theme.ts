export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningBackground: string;
}

export const palette: Record<'light' | 'dark', ThemeColors> = {
  light: {
    background: '#F3F4FB',
    surface: '#FFFFFF',
    text: '#161A36',
    textMuted: '#5C6184',
    border: '#E2E4F2',
    primary: '#4338CA',
    primarySoft: '#ECEDFF',
    onPrimary: '#FFFFFF',
    danger: '#B3261E',
    dangerSoft: '#FCEBEA',
    warning: '#7A4D00',
    warningBackground: '#FFF1D1',
  },
  dark: {
    background: '#0A0C18',
    surface: '#15182C',
    text: '#F1F2FC',
    textMuted: '#A7ACCC',
    border: '#272B48',
    primary: '#A5ADFF',
    primarySoft: '#232750',
    onPrimary: '#10133A',
    danger: '#FF938A',
    dangerSoft: '#3A1D24',
    warning: '#FFD58A',
    warningBackground: '#3A2E12',
  },
};

export type Gradient = readonly [string, string];

// Every gradient is dark enough for white text on top.
export const brandGradient: Gradient = ['#4338CA', '#0E7490'];

const accentGradients: readonly Gradient[] = [
  brandGradient,
  ['#9D174D', '#C2410C'],
  ['#065F46', '#0F766E'],
  ['#6B21A8', '#BE185D'],
  ['#1E3A8A', '#6D28D9'],
];

/** Gives each person their own card colour, the same on every phone. */
export function gradientFor(name: string): Gradient {
  let hash = 0;
  for (const char of name.trim().toLowerCase()) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return accentGradients[hash % accentGradients.length];
}

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 12, md: 16, lg: 26, pill: 999 } as const;

export const shadow = {
  card: '0px 8px 24px rgba(20, 18, 70, 0.10)',
  raised: '0px 10px 22px rgba(67, 56, 202, 0.32)',
} as const;

/** Smallest allowed size for anything that can be tapped. */
export const MIN_TAP_SIZE = 48;

export const typography = {
  display: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  heading: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },
  title: { fontSize: 19, fontWeight: '700' },
  body: { fontSize: 16, fontWeight: '400' },
  label: { fontSize: 14, fontWeight: '600' },
  caption: { fontSize: 13, fontWeight: '400' },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
} as const;
