import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { FadeIn } from '@/components/FadeIn';
import { ProfileCard } from '@/components/ProfileCard';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useCurrentProfile } from '@/store/profileStore';

export default function HomeScreen() {
  const profile = useCurrentProfile();

  if (!profile) {
    return (
      <StateView
        title="No card yet"
        message="Add your details to create your business card."
        actionLabel="Edit profile"
        onAction={() => router.push('/profile')}
      />
    );
  }

  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScreenHeader
        eyebrow={`Hello, ${profile.fullName.split(' ')[0]}`}
        title="My card"
        action={<ThemeToggle />}
      />
      <FadeIn>
        <ProfileCard profile={profile} />
      </FadeIn>
      <Button title="Share my card" icon="qr-code-outline" onPress={() => router.push('/my-qr')} />
      <Button title="Edit profile" variant="secondary" onPress={() => router.push('/profile')} />
      <Button title="Upgrade" icon="sparkles" variant="ghost" onPress={() => router.push('/upgrade')} />
    </Screen>
  );
}
