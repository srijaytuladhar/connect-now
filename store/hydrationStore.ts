import { create } from 'zustand';

type StoreName = 'auth' | 'profiles' | 'theme' | 'contacts';

interface HydrationState {
  loaded: Record<StoreName, boolean>;
  failed: boolean;
}

/**
 * Tracks whether saved data has been read. It is deliberately separate from the
 * persisted stores: updating them after a failed read would overwrite the data.
 */
export const useHydrationStore = create<HydrationState>()(() => ({
  loaded: { auth: false, profiles: false, theme: false, contacts: false },
  failed: false,
}));

export function reportHydration(name: StoreName, error: unknown) {
  useHydrationStore.setState((state) =>
    error ? { failed: true } : { loaded: { ...state.loaded, [name]: true } },
  );
}
