import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { gradientFor, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { cardPaint, qrModules, SIZE, type Paint } from '@/lib/pixelBuild';

/** How long the QR code is shown whole before it starts to fall. */
const HOLD_MS = 500;
const ROW_DELAY_MS = 42;
const SCATTER_MS = 140;
const FALL_MS = 420;
const LANDED_MS = HOLD_MS + (SIZE - 1) * ROW_DELAY_MS + SCATTER_MS + FALL_MS;
/** When the loader starts to dissolve into the real profile behind it. */
const FADE_FROM_MS = LANDED_MS + 350;
const TOTAL_MS = FADE_FROM_MS + 400;
/** How far the pixels fall, in pixels of the picture. */
const DROP = 12;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A fixed offset per pixel, so a row arrives as a ripple and not as one bar. */
const scatter = (column: number, row: number) => ((column * 37 + row * 17) % 11) / 10;

const square = (x: number, y: number, size: number) => {
  const inset = (1 - size) / 2;
  return `M${x + inset} ${(y + inset).toFixed(2)}h${size}v${size}h${-size}z`;
};

interface Props {
  name: string;
  /** Called once the loader has faded away and can be removed. */
  onDone: () => void;
}

/**
 * Covers the screen while a QR code comes apart, row by row, and its pixels fall and stack
 * into the shape of the person's card.
 */
export function ScanLoader({ name, onDone }: Props) {
  const { colors } = useAppTheme();
  const { width, height } = useWindowDimensions();
  const [elapsed, setElapsed] = useState(0);
  const modules = useMemo(() => qrModules(name), [name]);
  const [from, to] = gradientFor(name);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    const run = (reduceMotion: boolean) => {
      if (cancelled) return;
      // With reduced motion, start from the finished card.
      const started = performance.now() - (reduceMotion ? LANDED_MS : 0);
      const tick = () => {
        const now = performance.now() - started;
        setElapsed(now);
        if (now >= TOTAL_MS) finish();
        else frame = requestAnimationFrame(tick);
      };
      tick();
    };
    AccessibilityInfo.isReduceMotionEnabled().then(run, () => run(false));
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  // The view follows the pixels down: the code starts centred and the card ends centred.
  const travel = clamp((elapsed - HOLD_MS) / (LANDED_MS - HOLD_MS));
  const pan = DROP * (travel * travel * (3 - 2 * travel));
  const top = DROP / 2 - pan;

  const paths: Record<Paint | 'code', string> = {
    code: '',
    header: '',
    light: '',
    body: '',
    ink: '',
    muted: '',
  };
  for (let row = 0; row < SIZE; row++) {
    for (let column = 0; column < SIZE; column++) {
      // Bottom rows go first, so the card stacks up from its base.
      const leaves = HOLD_MS + (SIZE - 1 - row) * ROW_DELAY_MS + scatter(column, row) * SCATTER_MS;
      const fall = clamp((elapsed - leaves) / FALL_MS);
      const dark = modules[row * SIZE + column];

      if (fall === 0) {
        if (dark) paths.code += square(column, row + top, 0.9);
        continue;
      }
      const paint = cardPaint(column, row);
      if (!paint) continue;
      // Squared, so pixels speed up as they drop. Gaps close when they land.
      const y = row + top + DROP * fall * fall;
      paths[paint] += square(column, y, fall === 1 ? 1.04 : 0.8);
    }
  }

  const cell = Math.max(
    4,
    Math.floor(Math.min((width * 0.68) / SIZE, (height * 0.62) / (SIZE + DROP))),
  );
  const cardTop = top + DROP;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Building their profile"
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          opacity: 1 - clamp((elapsed - FADE_FROM_MS) / (TOTAL_MS - FADE_FROM_MS)),
        },
      ]}
    >
      <Svg
        width={cell * SIZE}
        height={cell * (SIZE + DROP)}
        viewBox={`0 0 ${SIZE} ${SIZE + DROP}`}
        style={{ opacity: clamp(elapsed / 180) }}
      >
        <Defs>
          <LinearGradient
            id="buildInk"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={cardTop}
            x2={SIZE}
            y2={cardTop + 15}
          >
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Path d={paths.code} fill={colors.text} />
        <Path d={paths.header} fill="url(#buildInk)" />
        <Path d={paths.body} fill={colors.surface} />
        <Path d={paths.light} fill="#FFFFFF" />
        <Path d={paths.ink} fill={colors.text} />
        <Path d={paths.muted} fill={colors.textMuted} />
      </Svg>
      <Text style={[typography.title, styles.caption, { color: colors.text }]}>
        Building {name.trim().split(/\s+/)[0]}’s profile
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  caption: { textAlign: 'center', paddingHorizontal: spacing.lg },
});
