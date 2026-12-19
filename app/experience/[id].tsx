import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/Button';
import { ControlledInput } from '@/components/FormInput';
import { PeriodFields } from '@/components/PeriodFields';
import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';
import { createId } from '@/lib/crypto';
import { goBack } from '@/lib/navigation';
import { showSuccess } from '@/lib/toast';
import { experienceSchema, LIMITS, type ExperienceValues } from '@/lib/validation';
import { useCurrentProfile, useProfileStore } from '@/store/profileStore';
import type { Experience } from '@/types';

function ExperienceForm({ userId, entry }: { userId: string; entry?: Experience }) {
  const saveExperience = useProfileStore((state) => state.saveExperience);
  const { control, handleSubmit, formState } = useForm<ExperienceValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      company: entry?.company ?? '',
      jobTitle: entry?.jobTitle ?? '',
      description: entry?.description ?? '',
      startDate: entry?.startDate ?? '',
      endDate: entry?.endDate ?? null,
      current: entry?.current ?? false,
    },
  });

  const submit = handleSubmit((values) => {
    saveExperience(userId, {
      ...values,
      id: entry?.id ?? createId(),
      endDate: values.current ? null : values.endDate,
    });
    showSuccess('Work experience saved');
    goBack();
  });

  return (
    <Screen>
      <ControlledInput
        control={control}
        name="company"
        label="Company"
        maxLength={LIMITS.organisation}
      />
      <ControlledInput
        control={control}
        name="jobTitle"
        label="Job title"
        maxLength={LIMITS.organisation}
      />
      <ControlledInput
        control={control}
        name="description"
        label="Description (optional)"
        multiline
        maxLength={LIMITS.description}
      />
      <PeriodFields
        control={control}
        currentLabel="Currently working here"
      />
      <Button title="Save" loading={formState.isSubmitting} onPress={() => void submit()} />
    </Screen>
  );
}

export default function ExperienceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useCurrentProfile();
  const entry = profile?.experience.find((item) => item.id === id);

  if (!profile || (id !== 'new' && !entry)) {
    return <StateView title="Entry not found" actionLabel="Go back" onAction={goBack} />;
  }
  return <ExperienceForm userId={profile.userId} entry={entry} />;
}
