import { useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { ConnectionInfo } from '@/components/ConnectionInfo';
import { ProfileCard } from '@/components/ProfileCard';
import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';
import { confirmAction } from '@/lib/confirm';
import { goBack } from '@/lib/navigation';
import { showSuccess } from '@/lib/toast';
import { useAuthStore } from '@/store/authStore';
import { useContacts, useContactsStore } from '@/store/contactsStore';

export default function ContactScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = useAuthStore((state) => state.currentUserId);
  const removeContact = useContactsStore((state) => state.removeContact);
  const contact = useContacts().find((item) => item.id === id);

  if (!contact || !userId) {
    return (
      <StateView
        title="Contact not found"
        message="They may have been removed."
        actionLabel="Go back"
        onAction={goBack}
      />
    );
  }

  const remove = () =>
    confirmAction(
      `Remove ${contact.profile.fullName}?`,
      'You will need their card again to add them back.',
      'Remove',
      () => {
        goBack();
        removeContact(userId, contact.id);
        showSuccess('Contact removed');
      },
    );

  return (
    <Screen>
      <ProfileCard
        profile={contact.profile}
        aboveContact={<ConnectionInfo key={contact.id} userId={userId} contact={contact} />}
      />
      <Button title="Remove contact" variant="danger" icon="trash-outline" onPress={remove} />
    </Screen>
  );
}
