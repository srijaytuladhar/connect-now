import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DemoLoginButtons } from '@/components/DemoLoginButtons';
import { ControlledInput } from '@/components/FormInput';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { showSuccess } from '@/lib/toast';
import { logInSchema, type LogInValues } from '@/lib/validation';
import { useAuthStore } from '@/store/authStore';

export default function LogInScreen() {
  const { colors } = useAppTheme();
  const logIn = useAuthStore((state) => state.logIn);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LogInValues>({
    resolver: zodResolver(logInSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async ({ email, password }) => {
    try {
      const result = await logIn(email, password);
      if (result.ok) showSuccess('Logged in');
      else setError('root', { message: result.error });
    } catch {
      setError('root', { message: 'Could not log in. Please try again.' });
    }
  });

  return (
    <Screen>
      <ScreenHeader eyebrow="Profile Share" title="Welcome back" />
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
        autoComplete="current-password"
        onSubmitEditing={() => void submit()}
      />
      {errors.root ? (
        <Text accessibilityRole="alert" style={[typography.body, { color: colors.danger }]}>
          {errors.root.message}
        </Text>
      ) : null}
      <Button title="Log in" loading={isSubmitting} onPress={() => void submit()} />
      </Card>
      <DemoLoginButtons />
    </Screen>
  );
}
