import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { aspectOf, CardImage } from '@/components/CardImage';
import { MIN_TAP_SIZE, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { OfficeCardImages } from '@/types';

/** Two faces that turn over with a tap. */
export function FlipCard({
  front,
  back,
  aspectRatio,
  label,
  maxWidth,
}: {
  front: ReactNode;
  back: ReactNode;
  aspectRatio: number;
  label: string;
  maxWidth?: number;
}) {
  const { colors } = useAppTheme();
  const [showBack, setShowBack] = useState(false);
  const [progress] = useState(() => new Animated.Value(0));
  const size = { aspectRatio, maxWidth: maxWidth ?? (aspectRatio < 1 ? 320 : undefined) };

  const flip = async () => {
    const next = !showBack;
    setShowBack(next);
    const toValue = next ? 1 : 0;
    if (await AccessibilityInfo.isReduceMotionEnabled().catch(() => true)) {
      progress.setValue(toValue);
      return;
    }
    Animated.timing(progress, {
      toValue,
      duration: 450,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const face = (from: number, visible: [number, number, number, number]) => ({
    // Fading at the half-way point backs up backfaceVisibility, which Android can ignore.
    opacity: progress.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: visible }),
    transform: [
      { perspective: 1000 },
      {
        rotateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [`${from}deg`, `${from + 180}deg`],
        }),
      },
    ],
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${showBack ? 'back' : 'front'}`}
      accessibilityHint="Turns the card over"
      onPress={() => void flip()}
      style={styles.pressable}
    >
      <View style={[styles.card, size]}>
        <Animated.View style={[styles.face, face(0, [1, 1, 0, 0])]}>
          {front}
        </Animated.View>
        <Animated.View style={[styles.face, face(180, [0, 0, 1, 1])]}>
          {back}
        </Animated.View>
      </View>
      <View style={styles.hint}>
        <Ionicons name="sync" size={16} color={colors.primary} />
        <Text style={[typography.label, { color: colors.primary }]}>
          Tap to see the {showBack ? 'front' : 'back'}
        </Text>
      </View>
    </Pressable>
  );
}

/** The printed office card. With both sides, a tap turns it over. */
export function OfficeCard({ images }: { images: OfficeCardImages }) {
  const { front, back } = images;
  const first = front ?? back;
  if (!first) return null;

  const aspectRatio = aspectOf(first);
  // A tall card is narrowed, so it does not fill the whole screen.
  const size = { aspectRatio, maxWidth: aspectRatio < 1 ? 320 : undefined };

  if (!front || !back) {
    return (
      <View style={[styles.card, size]}>
        <CardImage image={first} label={`Office business card, ${front ? 'front' : 'back'}`} />
      </View>
    );
  }

  return (
    <FlipCard
      aspectRatio={aspectRatio}
      label="Office business card"
      front={<CardImage image={front} label="Office business card, front" />}
      back={<CardImage image={back} label="Office business card, back" />}
    />
  );
}

const styles = StyleSheet.create({
  pressable: { gap: spacing.xs },
  // No rounded corners or clipping, which would cut into the printed design.
  card: { width: '100%', alignSelf: 'center' },
  face: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backfaceVisibility: 'hidden',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: MIN_TAP_SIZE,
  },
});
