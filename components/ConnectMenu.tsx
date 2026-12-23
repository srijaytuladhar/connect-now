import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  BackHandler,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '@/components/IconBadge';
import { CONNECT_SIZE } from '@/constants/tabBar';
import { brandGradient, radius, shadow, spacing, typography, type Gradient } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useOpenMethod } from '@/hooks/useOpenMethod';
import { qrChannel } from '@/lib/share/qr';
import { hideToast } from '@/lib/toast';

interface OptionProps {
  title: string;
  hint: string;
  icon: IconName;
  colors: Gradient;
  /** Where it floats to: -1 left, 0 straight up, 1 right. */
  side: -1 | 0 | 1;
  progress: Animated.Value;
  onPress: () => void;
}

/** One of the round buttons that float out of the Connect button. */
function Option({ title, hint, icon, colors, side, progress, onPress }: OptionProps) {
  const motion = {
    opacity: progress,
    transform: [
      { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-side * 60, 0] }) },
      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [70, 0] }) },
      { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
    ],
  };

  return (
    <Animated.View style={motion}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityHint={hint}
        onPress={onPress}
        style={({ pressed }) => [styles.option, pressed && styles.pressed]}
      >
        <LinearGradient colors={colors} style={styles.optionCircle}>
          <Ionicons name={icon} size={30} color="#FFFFFF" />
        </LinearGradient>
        <Text style={styles.optionLabel}>{title}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** True while the Android keyboard is up, when a floating button would cover the form. */
function useAndroidKeyboard() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return visible;
}

/**
 * The raised Connect button in the middle of the bottom bar, and the menu it opens.
 * It is drawn over the bar, not inside it: Android ignores taps outside a parent's bounds.
 */
export function ConnectMenu() {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const { open: openMethod } = useOpenMethod();
  const keyboardVisible = useAndroidKeyboard();
  const [expanded, setExpanded] = useState(false);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!expanded) {
      progress.setValue(0);
      return;
    }
    let cancelled = false;
    const run = (reduceMotion: boolean) => {
      if (cancelled) return;
      if (reduceMotion) return progress.setValue(1);
      Animated.spring(progress, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    };
    AccessibilityInfo.isReduceMotionEnabled().then(run, () => run(true));
    return () => {
      cancelled = true;
      progress.stopAnimation();
    };
  }, [expanded, progress]);

  // Android's back button closes the menu instead of leaving the page.
  useEffect(() => {
    if (!expanded || Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setExpanded(false);
      return true;
    });
    return () => subscription.remove();
  }, [expanded]);

  if (keyboardVisible) return null;

  const choose = (action: () => void) => () => {
    setExpanded(false);
    action();
  };

  return (
    <View style={styles.layer}>
      {expanded ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            onPress={() => setExpanded(false)}
            style={styles.backdrop}
          />
          <View style={[styles.options, { bottom: bottom + 112 }]}>
            <Option
              title="Share"
              hint="Shows your QR code"
              icon="qr-code"
              colors={brandGradient}
              side={-1}
              progress={progress}
              onPress={choose(() => void openMethod('qr', qrChannel.unavailableReason, '/my-qr'))}
            />
            <Option
              title="NFC"
              hint="Share or receive a card by tapping phones"
              icon="radio"
              colors={['#6B21A8', '#BE185D']}
              side={0}
              progress={progress}
              onPress={choose(() => router.push('/nfc'))}
            />
            <Option
              title="Receive"
              hint="Opens the camera to scan a QR code"
              icon="scan"
              colors={['#065F46', '#0F766E']}
              side={1}
              progress={progress}
              onPress={choose(() => router.push('/scan'))}
            />
          </View>
        </>
      ) : null}

      <View style={[styles.center, { bottom: bottom + 6 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Connect"
          accessibilityState={{ expanded }}
          aria-expanded={expanded}
          onPress={() => {
            hideToast(); // A toast would sit on top of the floating buttons.
            setExpanded((value) => !value);
          }}
          style={({ pressed }) => [styles.connect, pressed && styles.pressed]}
        >
          <LinearGradient
            colors={brandGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.circle, { borderColor: colors.surface }]}
          >
            <Ionicons name={expanded ? 'close' : 'share-social'} size={30} color="#FFFFFF" />
          </LinearGradient>
          {/* White over the dimmed page, so it stays readable while the menu is open. */}
          <Text style={[styles.label, { color: expanded ? '#FFFFFF' : colors.primary }]}>
            Connect
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const fill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const;

const styles = StyleSheet.create({
  layer: { ...fill, pointerEvents: 'box-none', zIndex: 10, elevation: 10 },
  backdrop: { ...fill, backgroundColor: 'rgba(5, 7, 20, 0.8)' },
  options: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
    pointerEvents: 'box-none',
  },
  option: { alignItems: 'center', gap: spacing.sm },
  optionCircle: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.55)',
  },
  optionLabel: { ...typography.label, color: '#FFFFFF' },
  center: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  connect: { alignItems: 'center', gap: 2 },
  circle: {
    width: CONNECT_SIZE,
    height: CONNECT_SIZE,
    borderRadius: CONNECT_SIZE / 2,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadow.raised,
  },
  label: { fontSize: 11, fontWeight: '700' },
  pressed: { transform: [{ scale: 0.94 }] },
});
