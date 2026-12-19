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
import { educationSchema, LIMITS, type EducationValues } from '@/lib/validation';
import { useCurrentProfile, useProfileStore } from '@/store/profileStore';
import type { Education } from '@/types';

function EducationForm({ userId, entry }: { userId: string; entry?: Education }) {
  const saveEducation = useProfileStore((state) => state.saveEducation);
  const { control, handleSubmit, formState } = useForm<EducationValues>({
    resolver: zodResolver(educationSchema),
    defaultValues: {
      institution: entry?.institution ?? '',
      degree: entry?.degree ?? '',
      startDate: entry?.startDate ?? '',
      endDate: entry?.endDate ?? null,
      current: entry?.current ?? false,
    },
  });

  const submit = handleSubmit((values) => {
    saveEducation(userId, {
      ...values,
      id: entry?.id ?? createId(),
      endDate: values.current ? null : values.endDate,
    });
    showSuccess('Education saved');
    goBack();
  });

  return (
    <Screen>
      <ControlledInput
        control={control}
        name="institution"
        label="Institution"
        maxLength={LIMITS.organisation}
      />
      <ControlledInput
        control={control}
        name="degree"
        label="Degree / qualification"
        maxLength={LIMITS.organisation}
      />
      <PeriodFields
        control={control}
        currentLabel="Currently studying"
      />
      <Button title="Save" loading={formState.isSubmitting} onPress={() => void submit()} />
    </Screen>
  );
}

export default function EducationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useCurrentProfile();
  const entry = profile?.education.find((item) => item.id === id);

  if (!profile || (id !== 'new' && !entry)) {
    return <StateView title="Entry not found" actionLabel="Go back" onAction={goBack} />;
  }
  return <EducationForm userId={profile.userId} entry={entry} />;
}
