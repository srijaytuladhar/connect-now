import type { IconName } from '@/components/IconBadge';
import { useDialogStore } from '@/store/dialogStore';

/** Asks before doing something destructive, using the app's own popup (ConfirmDialog). */
export function confirmAction(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void,
  icon: IconName = 'trash-outline',
) {
  useDialogStore.setState({ request: { title, message, confirmLabel, icon, onConfirm } });
}
