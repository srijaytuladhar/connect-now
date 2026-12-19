import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { ProfileCard } from '@/components/ProfileCard';
import { ScanLoader } from '@/components/ScanLoader';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { goBack } from '@/lib/navigation';
import { showInfo } from '@/lib/toast';
import { useProfileStore } from '@/store/profileStore';

export default function ReceivedProfileScreen() {
  const received = useProfileStore((state) => state.received);
  // A scan is instant, so a loader covers the profile long enough to notice it arriving.
  const [revealed, setRevealed] = useState(false);

  if (!received) {
    return (
      <StateView
        title="Nothing scanned yet"
        message="Scan a Profile Share QR code to see someone's card here."
        actionLabel="Go back"
        onAction={goBack}
      />
    );
  }

  return (
    <View style={styles.fill}>
      {/* Already drawn underneath, so the loader can dissolve straight into it. */}
      <View
        style={styles.fill}
        accessibilityElementsHidden={!revealed}
        importantForAccessibility={revealed ? 'auto' : 'no-hide-descendants'}
      >
        <Screen>
          <ScreenHeader eyebrow="Just received" title="New contact" />
          <Button
            title="Connect"
            icon="person-add-outline"
            onPress={() => showInfo('This feature is coming soon')}
          />
          <ProfileCard profile={received} />
          <Button title="Scan another" variant="ghost" onPress={() => router.replace('/scan')} />
        </Screen>
      </View>
      {revealed ? null : (
        <ScanLoader name={received.fullName} onDone={() => setRevealed(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
