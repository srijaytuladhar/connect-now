import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StateView } from '@/components/StateView';
import { receiveOverNfc, receiveUnavailableReason } from '@/lib/nfc/receive';
import { goBack } from '@/lib/navigation';
import { decodeSharePayload } from '@/lib/sharePayload';
import { useProfileStore } from '@/store/profileStore';

export default function NfcReceiveScreen() {
  const setReceived = useProfileStore((state) => state.setReceived);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const fail = (message: string) => {
      if (!signal.aborted) setError(message);
    };

    (async () => {
      const reason = await receiveUnavailableReason();
      if (signal.aborted) return;
      if (reason) return fail(reason);

      const data = await receiveOverNfc(signal);
      if (signal.aborted) return;
      if (data === null) return fail('That NFC tag does not hold a Connect Now profile.');

      const result = decodeSharePayload(data);
      if (!result.ok) return fail(result.error);
      setReceived(result.profile);
      router.replace('/received');
    })().catch(() => fail('Could not read the other phone. Hold the phones still and try again.'));

    return () => controller.abort();
  }, [attempt, setReceived]);

  if (error) {
    return (
      <StateView
        isError
        title="Could not receive"
        message={error}
        actionLabel="Try again"
        onAction={() => {
          setError(null);
          setAttempt((value) => value + 1);
        }}
      />
    );
  }

  return (
    <StateView
      loading
      icon="radio-outline"
      title="Waiting for a tap"
      message="The other person taps Connect, then NFC, then Share via NFC. Hold the backs of the two phones together."
      actionLabel="Cancel"
      onAction={goBack}
    />
  );
}
