import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { brandGradient, radius, shadow, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: ComponentProps<typeof Ionicons>['name'];
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useAppTheme();
  const inactive = disabled || loading;
  const filled = variant === 'primary';
  const foreground = filled ? '#FFFFFF' : variant === 'danger' ? colors.danger : colors.primary;
  const background =
    variant === 'secondary'
      ? colors.primarySoft
      : variant === 'danger'
        ? colors.dangerSoft
        : 'transparent';

  const content = loading ? (
    <ActivityIndicator color={foreground} />
  ) : (
    <>
      {icon ? <Ionicons name={icon} size={20} color={foreground} /> : null}
      <Text style={[styles.title, { color: foreground }]}>{title}</Text>
    </>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        filled && styles.raised,
        pressed && styles.pressed,
        inactive && styles.dimmed,
      ]}
    >
      {filled ? (
        <LinearGradient
          colors={brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.face}
        >
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.face, { backgroundColor: background }]}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.md },
  raised: { boxShadow: shadow.raised },
  face: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  title: { ...typography.body, fontWeight: '700', textAlign: 'center' },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  dimmed: { opacity: 0.6 },
});
