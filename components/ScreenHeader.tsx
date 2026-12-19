import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface Props {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** A button shown to the right of the heading. */
  action?: ReactNode;
}

/** The large heading at the top of a page. */
export function ScreenHeader({ eyebrow, title, subtitle, action }: Props) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.header}>
      <View style={styles.text}>
        <Text style={[typography.eyebrow, { color: colors.primary }]}>{eyebrow}</Text>
        <Text accessibilityRole="header" style={[typography.display, { color: colors.text }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[typography.body, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm },
  text: { flex: 1, gap: spacing.xs },
});
