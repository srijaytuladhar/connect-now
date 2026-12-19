import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { ThemePicker } from '@/components/ThemePicker';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { confirmAction } from '@/lib/confirm';
import { showSuccess } from '@/lib/toast';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useCurrentProfile, useProfileStore } from '@/store/profileStore';

export default function SettingsScreen() {
  const { colors } = useAppTheme();
  const user = useCurrentUser();
  const profile = useCurrentProfile();
  const logOut = useAuthStore((state) => state.logOut);
  const setReceived = useProfileStore((state) => state.setReceived);

  if (!user) return <StateView loading title="Signing out…" />;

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

  const name = profile?.fullName ?? user.email;

  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScreenHeader eyebrow="Account" title="Settings" />
      <Card style={styles.account}>
        <Avatar name={name} />
        <View style={styles.who}>
          <Text style={[typography.title, { color: colors.text }]}>{name}</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Signed in as {user.email}
          </Text>
        </View>
      </Card>
      <ThemePicker />
      <Button title="Log out" variant="danger" icon="log-out-outline" onPress={confirmLogOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  account: { flexDirection: 'row', alignItems: 'center' },
  who: { flex: 1, gap: spacing.xs },
});
