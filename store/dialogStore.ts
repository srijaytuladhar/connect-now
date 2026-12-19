import { create } from 'zustand';
import type { IconName } from '@/components/IconBadge';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  icon: IconName;
  onConfirm: () => void;
}

interface DialogState {
  /** The question on screen, or null when no popup is open. */
  request: ConfirmRequest | null;
  close: () => void;
}

export const useDialogStore = create<DialogState>()((set) => ({
  request: null,
  close: () => set({ request: null }),
}));
