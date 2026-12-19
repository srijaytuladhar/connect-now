import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { IconBadge, type IconName } from '@/components/IconBadge';
import { Pulse } from '@/components/Pulse';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface StateViewProps {
  title: string;
  message?: string;
  loading?: boolean;
  isError?: boolean;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
}

/** Shared loading, empty and error presentation. */
export function StateView({
  title,
  message,
  loading = false,
  isError = false,
  icon,
  actionLabel,
  onAction,
}: StateViewProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container} accessibilityRole={isError ? 'alert' : undefined}>
      {loading && icon ? (
        <Pulse icon={icon} />
      ) : loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <IconBadge
          name={icon ?? (isError ? 'alert-circle-outline' : 'sparkles-outline')}
          tone={isError ? 'danger' : 'primary'}
          size={88}
        />
      )}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <Button title={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  title: { ...typography.heading, textAlign: 'center' },
  message: { ...typography.body, textAlign: 'center', lineHeight: 23, maxWidth: 360 },
  action: { alignSelf: 'stretch', width: '100%', maxWidth: 320, marginHorizontal: 'auto' },
});
