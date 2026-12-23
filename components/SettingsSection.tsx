import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { ThemePicker } from '@/components/ThemePicker';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { confirmAction } from '@/lib/confirm';
import { showSuccess } from '@/lib/toast';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useCurrentProfile, useProfileStore } from '@/store/profileStore';

/** Account, theme and log out, shown at the bottom of the Profile page. */
export function SettingsSection() {
  const { colors } = useAppTheme();
  const user = useCurrentUser();
  const profile = useCurrentProfile();
  const logOut = useAuthStore((state) => state.logOut);
  const setReceived = useProfileStore((state) => state.setReceived);

  if (!user) return null;

  const confirmLogOut = () => {
    confirmAction(
      'Log out?',
      'Your profile stays saved on this device.',
      'Log out',
      () => {
        setReceived(null);
        logOut();
        showSuccess('Logged out');
      },
      'log-out-outline',
    );
  };

  const name = profile?.fullName || user.email;

  return (
    <View style={styles.section}>
      <Card>
        <SectionTitle icon="settings" title="Settings" />
        <View style={styles.account}>
          <Avatar name={name} />
          <View style={styles.who}>
            <Text style={[typography.title, { color: colors.text }]}>{name}</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Signed in as {user.email}
            </Text>
          </View>
        </View>
      </Card>
      <ThemePicker />
      <Button title="Log out" variant="danger" icon="log-out-outline" onPress={confirmLogOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  account: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  who: { flex: 1, gap: spacing.xs },
});
