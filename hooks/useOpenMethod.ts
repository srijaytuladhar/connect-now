import { router } from 'expo-router';
import { useState } from 'react';
import type { ShareChannel } from '@/lib/share/types';
import { showError, showInfo } from '@/lib/toast';

export type MethodId = ShareChannel['id'] | 'nfc-receive';

/** Opens the screen for a sharing or receiving method, or says why this phone cannot use it. */
export function useOpenMethod() {
  const [busy, setBusy] = useState<MethodId | null>(null);

  const open = async (
    id: MethodId,
    unavailableReason: () => Promise<string | null>,
    route: '/my-qr' | '/nfc-share' | '/nfc-receive',
  ) => {
    setBusy(id);
    try {
      const reason = await unavailableReason();
      if (reason) showInfo(reason);
      else router.push(route);
    } catch {
      showError('Something went wrong. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return { busy, open };
}
