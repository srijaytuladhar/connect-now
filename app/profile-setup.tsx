import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BasicInfoForm } from '@/components/BasicInfoForm';
import { Button } from '@/components/Button';
import { EntrySections } from '@/components/EntrySections';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { showSuccess } from '@/lib/toast';
import { useAuthStore } from '@/store/authStore';
import { useCurrentProfile, useProfileStore } from '@/store/profileStore';

export default function ProfileSetupScreen() {
  const { colors } = useAppTheme();
  const userId = useAuthStore((state) => state.currentUserId);
  const logOut = useAuthStore((state) => state.logOut);
  const finishSetup = useProfileStore((state) => state.finishSetup);
  const profile = useCurrentProfile();
  const [editingBasics, setEditingBasics] = useState(false);

  if (!userId) return <StateView loading title="Loading…" />;

  const showBasics = !profile || editingBasics;

  return (
    // The key resets the scroll position when moving between steps.
    <Screen key={showBasics ? 'basics' : 'entries'} edges={['top', 'left', 'right', 'bottom']}>
      <ScreenHeader
        eyebrow={showBasics ? 'Step 1 of 2' : 'Step 2 of 2'}
        title="Set up your profile"
        subtitle={
          showBasics ? 'Start with the basics.' : 'Education and work. You can also add these later.'
        }
      />
      <View style={styles.progress}>
        {[true, !showBasics].map((done, index) => (
          <View
            key={index}
            style={[styles.step, { backgroundColor: done ? colors.primary : colors.border }]}
          />
        ))}
      </View>

      {showBasics ? (
        <BasicInfoForm
          userId={userId}
          profile={profile}
          submitLabel="Continue"
          onSaved={() => setEditingBasics(false)}
        />
      ) : (
        <>
          <EntrySections profile={profile} />
          <Button
            title="Finish"
            onPress={() => {
              finishSetup(userId);
              showSuccess('Your card is ready');
            }}
          />
          <Button title="Edit basic info" variant="ghost" onPress={() => setEditingBasics(true)} />
        </>
      )}
      <Button
        title="Log out"
        variant="ghost"
        onPress={() => {
          logOut();
          showSuccess('Logged out');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: 'row', gap: spacing.sm },
  step: { flex: 1, height: 6, borderRadius: radius.pill },
});
