import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { IconBadge } from '@/components/IconBadge';
import { Pulse } from '@/components/Pulse';
import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { goBack } from '@/lib/navigation';
import { nfcChannel } from '@/lib/share/nfc';
import { encodeSharePayload } from '@/lib/sharePayload';
import { showSuccess } from '@/lib/toast';
import { useCurrentProfile } from '@/store/profileStore';

type Status = 'starting' | 'waiting' | 'sent' | 'error';

export default function NfcShareScreen() {
  const { colors } = useAppTheme();
  const profile = useCurrentProfile();
  const [status, setStatus] = useState<Status>('starting');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const payload = profile ? encodeSharePayload(profile).data : null;

  // The phone acts as a tag only while this screen is open.
  useEffect(() => {
    if (!payload) return;
    const controller = new AbortController();
    const { signal } = controller;

    const fail = (message: string) => {
      if (signal.aborted) return;
      setError(message);
      setStatus('error');
    };

    (async () => {
      const reason = await nfcChannel.unavailableReason();
      if (signal.aborted) return;
      if (reason) return fail(reason);
      await nfcChannel.share(payload, {
        signal,
        onSent: () => {
          setStatus('sent');
          showSuccess('Profile sent');
        },
      });
      if (!signal.aborted) setStatus((current) => (current === 'starting' ? 'waiting' : current));
    })().catch(() => fail('NFC sharing could not start.'));

    return () => controller.abort();
  }, [payload, attempt]);

  if (!payload || status === 'starting') return <StateView loading title="Starting NFC…" />;

  if (status === 'error') {
    return (
      <StateView
        isError
        title="Cannot share by NFC"
        message={error}
        actionLabel="Try again"
        onAction={() => {
          setStatus('starting');
          setAttempt((value) => value + 1);
        }}
      />
    );
  }

  return (
    <Screen>
      <View style={styles.center}>
        {status === 'sent' ? (
          <IconBadge name="checkmark" size={104} />
        ) : (
          <Pulse icon="phone-portrait-outline" />
        )}
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
          {status === 'sent' ? 'Profile sent' : 'Ready to send'}
        </Text>
        <Text style={[styles.body, { color: colors.textMuted }]}>
          On the other phone, tap Connect, then NFC, then Receive via NFC. Hold the backs of the two phones
          together and keep this screen open.
        </Text>
      </View>
      <Button title="Done" variant="secondary" onPress={goBack} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  title: { ...typography.heading, textAlign: 'center' },
  body: { ...typography.body, textAlign: 'center' },
});
