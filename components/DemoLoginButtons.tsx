import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { radius, shadow, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { DEMO_USERS } from '@/lib/demoUsers';
import { showSuccess } from '@/lib/toast';
import { logInAsDemo } from '@/store/demoLogin';

export function DemoLoginButtons() {
  const { colors } = useAppTheme();

  return (
    <View style={styles.block}>
      <Text style={[typography.eyebrow, { color: colors.textMuted, textAlign: 'center' }]}>
        Or try it without an account
      </Text>
      <View style={styles.row}>
        {DEMO_USERS.map((demo) => (
          <Pressable
            key={demo.id}
            accessibilityRole="button"
            accessibilityLabel={`Log in as ${demo.profile.fullName}`}
            onPress={() => {
              logInAsDemo(demo);
              showSuccess(`Logged in as ${demo.profile.fullName}`);
            }}
            style={({ pressed }) => [
              styles.tile,
              { backgroundColor: colors.surface, borderColor: colors.border },
              pressed && styles.pressed,
            ]}
          >
            <Avatar name={demo.profile.fullName} photo={demo.profile.photo} size={52} />
            <Text style={[styles.name, { color: colors.text }]}>{demo.profile.fullName}</Text>
            <Text style={[styles.title, { color: colors.textMuted }]}>{demo.profile.title}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    boxShadow: shadow.card,
  },
  name: { ...typography.label, textAlign: 'center', marginTop: spacing.xs },
  title: { ...typography.caption, fontSize: 12, textAlign: 'center' },
  pressed: { transform: [{ scale: 0.97 }] },
});
