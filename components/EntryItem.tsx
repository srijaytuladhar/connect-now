import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MIN_TAP_SIZE, radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface EntryItemProps {
  heading: string;
  subheading: string;
  period: string;
  description?: string;
  current?: boolean;
  /** The last entry has no line running down to the next one. */
  isLast?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

/** One step on the education or work timeline, with edit and delete when handlers are given. */
export function EntryItem({
  heading,
  subheading,
  period,
  description,
  current = false,
  isLast = false,
  onEdit,
  onDelete,
}: EntryItemProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View
          style={[
            styles.dot,
            { borderColor: colors.primary, backgroundColor: current ? colors.primary : 'transparent' },
          ]}
        />
        {isLast ? null : <View style={[styles.line, { backgroundColor: colors.border }]} />}
      </View>

      <View style={[styles.text, !isLast && styles.spaced]}>
        <Text style={[styles.heading, { color: colors.text }]}>{heading}</Text>
        <Text style={[typography.label, { color: colors.primary }]}>{subheading}</Text>
        <View style={styles.meta}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{period}</Text>
          {current ? (
            <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.badgeText, { color: colors.primary }]}>Current</Text>
            </View>
          ) : null}
        </View>
        {description ? (
          <Text style={[styles.description, { color: colors.textMuted }]}>{description}</Text>
        ) : null}
      </View>

      {onEdit ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${heading}, ${subheading}`}
          onPress={onEdit}
          style={styles.action}
        >
          <Ionicons name="create-outline" size={22} color={colors.primary} />
        </Pressable>
      ) : null}
      {onDelete ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${heading}, ${subheading}`}
          onPress={onDelete}
          style={styles.action}
        >
          <Ionicons name="trash-outline" size={22} color={colors.danger} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  rail: { width: 14, alignItems: 'center', paddingTop: 5 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2.5 },
  line: { flex: 1, width: 2, marginTop: spacing.xs, borderRadius: 1 },
  text: { flex: 1, gap: 3 },
  spaced: { paddingBottom: spacing.md },
  heading: { ...typography.body, fontWeight: '700' },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
  badgeText: { fontSize: 11, fontWeight: '700' },
  description: { ...typography.caption, lineHeight: 19, marginTop: 2 },
  action: {
    width: MIN_TAP_SIZE,
    height: MIN_TAP_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
