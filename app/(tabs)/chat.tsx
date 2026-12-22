import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';

export default function ChatScreen() {
  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScreenHeader eyebrow="Messages" title="Chat" />
      <StateView
        icon="chatbubbles-outline"
        title="Chat is not available yet"
        message="Messaging between phones needs an online service, which Connect Now does not have yet."
        actionLabel="View my contacts"
        onAction={() => router.push('/contacts')}
      />
    </Screen>
  );
}
