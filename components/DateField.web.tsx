import { StyleSheet, Text, View } from 'react-native';
import type { DateFieldProps } from '@/components/DateField';
import { MIN_TAP_SIZE, radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { toIsoDate } from '@/lib/dates';

/** Browser version: the native date picker does not exist there, so use the browser's own. */
export function DateField({
  label,
  value,
  onChange,
  error,
  minimumDate,
  maximumDate,
}: DateFieldProps) {
  const { colors, isDark } = useAppTheme();

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <input
        type="date"
        aria-label={label}
        value={value ?? ''}
        min={minimumDate ? toIsoDate(minimumDate) : undefined}
        max={maximumDate ? toIsoDate(maximumDate) : undefined}
        onChange={(event) => onChange(event.target.value)}
        style={{
          boxSizing: 'border-box',
          width: '100%',
          minHeight: MIN_TAP_SIZE,
          padding: `0 ${spacing.md}px`,
          borderWidth: 1,
          borderStyle: 'solid',
          borderColor: error ? colors.danger : colors.border,
          borderRadius: radius.sm,
          backgroundColor: colors.surface,
          color: colors.text,
          colorScheme: isDark ? 'dark' : 'light',
          fontSize: typography.body.fontSize,
          fontFamily: 'inherit',
        }}
      />
      {error ? (
        <Text accessibilityRole="alert" style={[typography.caption, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: typography.label,
});
