import { useState } from 'react';
import { pickImage } from '@/lib/images';
import { showError } from '@/lib/toast';
import type { StoredImage } from '@/types';

/** Opens the photo library, showing a busy state and any problem. */
export function useImagePick() {
  const [busy, setBusy] = useState(false);

  const pick = async (onPicked: (image: StoredImage) => void) => {
    setBusy(true);
    try {
      const image = await pickImage();
      if (image) onPicked(image);
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Could not add that picture.');
    } finally {
      setBusy(false);
    }
  };

  return { busy, pick };
}
