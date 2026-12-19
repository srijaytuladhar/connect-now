import { Appearance, Platform } from 'react-native';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage, STORAGE_KEYS } from '@/lib/storage';
import { reportHydration } from '@/store/hydrationStore';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeState {
  /** 'system' follows the phone's own setting. */
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'system',
      setMode: (mode) => set({ mode }),
    }),
    {
      name: STORAGE_KEYS.theme,
      storage: persistStorage<Pick<ThemeState, 'mode'>>(),
      partialize: ({ mode }) => ({ mode }),
      // A choice that cannot be read is not worth blocking the app: follow the phone instead.
      onRehydrateStorage: () => () => reportHydration('theme', undefined),
    },
  ),
);

// Keeps the parts the system draws (keyboard, date picker, scrollbars) in the same theme.
useThemeStore.subscribe(({ mode }) => {
  if (Platform.OS === 'web') {
    document.documentElement.style.colorScheme = mode === 'system' ? 'light dark' : mode;
  } else {
    Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
  }
});
