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
import { showSuccess } from '@/lib/toast';
import { useAuthStore } from '@/store/authStore';
import { isSamePerson, useContacts, useContactsStore } from '@/store/contactsStore';
import { useProfileStore } from '@/store/profileStore';

export default function ReceivedProfileScreen() {
  const received = useProfileStore((state) => state.received);
  // A scan is instant, so a loader covers the profile long enough to notice it arriving.
  const [revealed, setRevealed] = useState(false);
  const userId = useAuthStore((state) => state.currentUserId);
  const saveContact = useContactsStore((state) => state.saveContact);
  const contacts = useContacts();

  if (!received) {
    return (
      <StateView
        title="Nothing scanned yet"
        message="Scan a Connect Now QR code to see someone's card here."
        actionLabel="Go back"
        onAction={goBack}
      />
    );
  }

  const saved = contacts.find((contact) => isSamePerson(contact.profile, received));
  const upToDate = saved?.profile.updatedAt === received.updatedAt;

  const connect = () => {
    if (!userId) return;
    saveContact(userId, received);
    showSuccess(saved ? 'Contact updated' : 'Saved to My Contacts');
  };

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
            title={upToDate ? 'In My Contacts' : saved ? 'Update contact' : 'Connect'}
            icon={upToDate ? 'checkmark' : 'person-add-outline'}
            disabled={upToDate}
            onPress={connect}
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
