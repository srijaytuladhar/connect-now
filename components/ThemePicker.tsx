import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import type { IconName } from '@/components/IconBadge';
import { SectionTitle } from '@/components/SectionTitle';
import { MIN_TAP_SIZE, radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useThemeStore, type ThemeMode } from '@/store/themeStore';

const options: { mode: ThemeMode; label: string; icon: IconName }[] = [
  { mode: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { mode: 'light', label: 'Light', icon: 'sunny-outline' },
  { mode: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export function ThemePicker() {
  const { colors } = useAppTheme();
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <Card>
      <SectionTitle icon="contrast" title="Appearance" />
      <View
        accessibilityRole="radiogroup"
        style={[styles.track, { backgroundColor: colors.background }]}
      >
        {options.map((option) => {
          const selected = option.mode === mode;
          const color = selected ? colors.onPrimary : colors.textMuted;
          return (
            <Pressable
              key={option.mode}
              accessibilityRole="radio"
              accessibilityLabel={`${option.label} theme`}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              onPress={() => setMode(option.mode)}
              style={[styles.option, selected && { backgroundColor: colors.primary }]}
            >
              <Ionicons name={option.icon} size={20} color={color} />
              <Text style={[typography.label, { color }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', gap: spacing.xs, padding: spacing.xs, borderRadius: radius.md },
  option: {
    flex: 1,
    minHeight: MIN_TAP_SIZE + 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: radius.sm,
  },
});
