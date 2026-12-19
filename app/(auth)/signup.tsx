import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ControlledInput } from '@/components/FormInput';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { showSuccess } from '@/lib/toast';
import { signUpSchema, type SignUpValues } from '@/lib/validation';
import { useAuthStore } from '@/store/authStore';

export default function SignUpScreen() {
  const { colors } = useAppTheme();
  const signUp = useAuthStore((state) => state.signUp);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  // A successful sign-up changes the session, and the route guard moves on to setup.
  const submit = handleSubmit(async ({ email, password }) => {
    try {
      const result = await signUp(email, password);
      if (result.ok) showSuccess('Account created');
      else setError('root', { message: result.error });
    } catch {
      setError('root', { message: 'Could not create the account. Please try again.' });
    }
  });

  return (
    <Screen>
      <ScreenHeader eyebrow="Profile Share" title="Create your card" subtitle="Your details stay on this device." />
      <Card>
      <ControlledInput
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
      />
      <ControlledInput
        control={control}
        name="password"
        label="Password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <ControlledInput
        control={control}
        name="confirmPassword"
        label="Confirm password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        onSubmitEditing={() => void submit()}
      />
      {errors.root ? (
        <Text accessibilityRole="alert" style={[typography.body, { color: colors.danger }]}>
          {errors.root.message}
        </Text>
      ) : null}
      <Button title="Create account" loading={isSubmitting} onPress={() => void submit()} />
      </Card>
    </Screen>
  );
}
