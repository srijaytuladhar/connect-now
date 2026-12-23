import { BasicInfoForm } from '@/components/BasicInfoForm';
import { EntrySections } from '@/components/EntrySections';
import { OfficeCardEditor } from '@/components/OfficeCardEditor';
import { ProfilePhotoEditor } from '@/components/ProfilePhotoEditor';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SettingsSection } from '@/components/SettingsSection';
import { StateView } from '@/components/StateView';
import { showSuccess } from '@/lib/toast';
import { useCurrentProfile } from '@/store/profileStore';

export default function ProfileScreen() {
  const profile = useCurrentProfile();

  if (!profile) return <StateView loading title="Loading your profile…" />;

  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScreenHeader eyebrow="Your details" title="Profile" subtitle="This is what people see on your card." />
      <ProfilePhotoEditor profile={profile} />
      <BasicInfoForm
        key={profile.userId}
        userId={profile.userId}
        profile={profile}
        submitLabel="Save basic info"
        onSaved={() => showSuccess('Profile saved')}
      />
      <OfficeCardEditor profile={profile} />
      <EntrySections profile={profile} />
      <SettingsSection />
    </Screen>
  );
}
