import type { ShareChannel } from '@/lib/share/types';

export const qrChannel: ShareChannel = {
  id: 'qr',
  unavailableReason: async () => null,
  // A QR code is read by the other phone's camera: showing it on screen is all it takes.
  share: async () => {},
};
