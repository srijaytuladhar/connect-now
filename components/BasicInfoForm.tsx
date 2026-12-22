import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ControlledInput } from '@/components/FormInput';
import { SectionTitle } from '@/components/SectionTitle';
import { basicInfoSchema, LIMITS, type BasicInfoValues } from '@/lib/validation';
import { useProfileStore } from '@/store/profileStore';
import type { Profile } from '@/types';

interface Props {
  userId: string;
  profile: Profile | null;
  submitLabel: string;
  onSaved: () => void;
}

export function BasicInfoForm({ userId, profile, submitLabel, onSaved }: Props) {
  const saveBasicInfo = useProfileStore((state) => state.saveBasicInfo);
  const { control, handleSubmit, reset, formState } = useForm<BasicInfoValues>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      fullName: profile?.fullName ?? '',
      title: profile?.title ?? '',
      address: profile?.address ?? '',
      workplace: profile?.workplace ?? '',
      email: profile?.email ?? '',
      phone: profile?.phone ?? '',
      yearsOfExperience: profile?.yearsOfExperience?.toString() ?? '',
    },
  });

  const submit = handleSubmit((values) => {
    saveBasicInfo(userId, {
      ...values,
      yearsOfExperience:
        values.yearsOfExperience === '' ? null : Number(values.yearsOfExperience),
    });
    reset(values);
    onSaved();
  });

  return (
    <Card>
      <SectionTitle icon="person" title="Basic info" />
      <ControlledInput
        control={control}
        name="fullName"
        label="Full name (required)"
        autoCapitalize="words"
        maxLength={LIMITS.name}
      />
      <ControlledInput
        control={control}
        name="title"
        label="Title / headline (required)"
        placeholder="e.g. Software Engineer"
        maxLength={LIMITS.title}
      />
      <ControlledInput
        control={control}
        name="email"
        label="Email"
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        maxLength={LIMITS.email}
      />
      <ControlledInput
        control={control}
        name="phone"
        label="Phone number"
        placeholder="+977 98XXXXXXXX"
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={LIMITS.phone}
      />
      <ControlledInput
        control={control}
        name="address"
        label="Address"
        multiline
        maxLength={LIMITS.address}
      />
      <ControlledInput
        control={control}
        name="workplace"
        label="Current workplace"
        maxLength={LIMITS.organisation}
      />
      <ControlledInput
        control={control}
        name="yearsOfExperience"
        label="Total years of experience"
        keyboardType="decimal-pad"
        maxLength={4}
      />
      <Button title={submitLabel} loading={formState.isSubmitting} onPress={() => void submit()} />
    </Card>
  );
}
