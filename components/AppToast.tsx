import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast, { type ToastConfig } from 'react-native-toast-message';
import type { IconName } from '@/components/IconBadge';
import { MIN_TAP_SIZE, radius, shadow, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

type Tone = 'info' | 'success' | 'error';

const icons: Record<Tone, IconName> = {
  info: 'information-circle',
  success: 'checkmark-circle',
  error: 'alert-circle',
};

function ToastBody({ message, tone }: { message?: string; tone: Tone }) {
  const { colors } = useAppTheme();
  const accent = tone === 'error' ? colors.danger : colors.primary;

  return (
    <View
      accessibilityRole="alert"
      style={[styles.toast, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Ionicons name={icons[tone]} size={24} color={accent} />
      <Text style={[styles.text, { color: colors.text }]}>{message}</Text>
    </View>
  );
}

const config: ToastConfig = {
  info: ({ text1 }) => <ToastBody tone="info" message={text1} />,
  success: ({ text1 }) => <ToastBody tone="success" message={text1} />,
  error: ({ text1 }) => <ToastBody tone="error" message={text1} />,
};

export function AppToast() {
  const { bottom } = useSafeAreaInsets();
  return <Toast config={config} position="bottom" bottomOffset={bottom + 100} />;
}

const styles = StyleSheet.create({
  toast: {
    minHeight: MIN_TAP_SIZE,
    width: '90%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    boxShadow: shadow.card,
  },
  text: { ...typography.body, fontWeight: '600', flex: 1 },
});
