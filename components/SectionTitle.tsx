import { StyleSheet, Text, View } from 'react-native';
import { IconBadge, type IconName } from '@/components/IconBadge';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

export function SectionTitle({ icon, title }: { icon: IconName; title: string }) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.row}>
      <IconBadge name={icon} size={36} />
      <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
