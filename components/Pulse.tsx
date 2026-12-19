import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import type { IconName } from '@/components/IconBadge';
import { brandGradient } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

/** An icon with rings spreading out from it, for "waiting for the other phone". */
export function Pulse({ icon }: { icon: IconName }) {
  const { colors } = useAppTheme();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled || reduceMotion) return;
      loop = Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: 1800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      );
      loop.start();
    }, () => {});
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [progress]);

  const ring = {
    borderColor: colors.primary,
    opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
    transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
  };

  return (
    <View style={styles.area}>
      <Animated.View style={[styles.ring, ring]} />
      <LinearGradient colors={brandGradient} style={styles.core}>
        <Ionicons name={icon} size={46} color="#FFFFFF" />
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 104, height: 104, borderRadius: 52, borderWidth: 2 },
  core: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
