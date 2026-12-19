export interface ShareOptions {
  /** Aborting ends the offer, for example when the screen is closed. */
  signal: AbortSignal;
  /** Called when the other phone has read the profile. */
  onSent: () => void;
}

/** One way of handing a profile to another phone. */
export interface ShareChannel {
  id: 'qr' | 'nfc';
  /** Why the channel cannot be used right now, or null when it can. */
  unavailableReason: () => Promise<string | null>;
  /** Offers the payload to another phone until the signal aborts. */
  share: (payload: string, options: ShareOptions) => Promise<void>;
}
