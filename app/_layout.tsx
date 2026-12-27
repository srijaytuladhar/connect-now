import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppToast } from '@/components/AppToast';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StateView } from '@/components/StateView';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useContactsStore } from '@/store/contactsStore';
import { useHydrationStore } from '@/store/hydrationStore';
import { useProfileStore } from '@/store/profileStore';

export { ErrorBoundary } from 'expo-router';

function retryLoading() {
  useHydrationStore.setState({ failed: false });
  void useAuthStore.persist.rehydrate();
  void useProfileStore.persist.rehydrate();
  void useContactsStore.persist.rehydrate();
}

function RootNavigator() {
  const user = useCurrentUser();
  const signedIn = user !== null;
  const { colors } = useAppTheme();
  const ready = useProfileStore((state) => (user ? state.setupDone[user.id] === true : false));

  return (
    <Stack
      screenOptions={{
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
      }}
    >
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && !ready}>
        <Stack.Screen name="profile-setup" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={ready}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="my-qr" options={{ headerShown: false }} />
        <Stack.Screen name="scan" options={{ title: 'Scan QR code' }} />
        <Stack.Screen name="received" options={{ title: 'Received profile' }} />
        <Stack.Screen name="contacts/[id]" options={{ title: 'Contact' }} />
        <Stack.Screen name="conversation/[id]" options={{ title: 'Chat' }} />
        <Stack.Screen name="upgrade" options={{ title: 'Upgrade' }} />
        <Stack.Screen name="nfc" options={{ title: 'Connect' }} />
        <Stack.Screen name="nfc-share" options={{ title: 'Share via NFC' }} />
        <Stack.Screen name="nfc-receive" options={{ title: 'Receive via NFC' }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="education/[id]" options={{ title: 'Education' }} />
        <Stack.Screen name="experience/[id]" options={{ title: 'Work experience' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const { isDark, colors } = useAppTheme();
  const loaded = useHydrationStore(
    ({ loaded }) => loaded.auth && loaded.profiles && loaded.theme && loaded.contacts,
  );
  const failed = useHydrationStore((state) => state.failed);
  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: colors.background }}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        {failed ? (
          <StateView
            isError
            title="Could not load your saved data"
            message="Nothing has been changed. Try again."
            actionLabel="Try again"
            onAction={retryLoading}
          />
        ) : loaded ? (
          <RootNavigator />
        ) : (
          <StateView loading title="Loading…" />
        )}
        <ConfirmDialog />
        <AppToast />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
