import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';
import { MIN_TAP_SIZE, radius } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useThemeStore } from '@/store/themeStore';

interface Props {
  /** White on glass, for use on top of a gradient. */
  onGradient?: boolean;
}

/** Sun or moon button that switches between light and dark. */
export function ThemeToggle({ onGradient = false }: Props) {
  const { isDark, colors } = useAppTheme();
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={() => setMode(isDark ? 'light' : 'dark')}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: onGradient ? 'rgba(255, 255, 255, 0.18)' : colors.primarySoft },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={isDark ? 'sunny' : 'moon'}
        size={22}
        color={onGradient ? '#FFFFFF' : colors.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TAP_SIZE,
    height: MIN_TAP_SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.92 }] },
});
