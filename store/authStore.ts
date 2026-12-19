import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createId, createSalt, hashPassword } from '@/lib/crypto';
import { persistStorage, STORAGE_KEYS } from '@/lib/storage';
import { reportHydration } from '@/store/hydrationStore';
import type { User } from '@/types';

export type AuthResult = { ok: true } | { ok: false; error: string };

interface PersistedAuth {
  users: User[];
  currentUserId: string | null;
}

interface AuthState extends PersistedAuth {
  signUp: (email: string, password: string) => Promise<AuthResult>;
  logIn: (email: string, password: string) => Promise<AuthResult>;
  logOut: () => void;
}

const normalise = (email: string) => email.trim().toLowerCase();

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUserId: null,

      signUp: async (email, password) => {
        const address = normalise(email);
        const salt = await createSalt();
        const passwordHash = await hashPassword(password, salt);
        if (get().users.some((user) => user.email === address)) {
          return { ok: false, error: 'An account with this email already exists. Log in instead.' };
        }
        const user: User = {
          id: createId(),
          email: address,
          passwordHash,
          salt,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ users: [...state.users, user], currentUserId: user.id }));
        return { ok: true };
      },

      logIn: async (email, password) => {
        const address = normalise(email);
        const user = get().users.find((candidate) => candidate.email === address);
        if (!user) {
          return { ok: false, error: 'No account found for this email on this phone.' };
        }
        if (!user.passwordHash) {
          return { ok: false, error: 'This is a demo account. Use its button to log in.' };
        }
        if ((await hashPassword(password, user.salt)) !== user.passwordHash) {
          return { ok: false, error: 'Wrong password. Please try again.' };
        }
        set({ currentUserId: user.id });
        return { ok: true };
      },

      logOut: () => set({ currentUserId: null }),
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: persistStorage<PersistedAuth>(),
      partialize: ({ users, currentUserId }) => ({ users, currentUserId }),
      onRehydrateStorage: () => (_state, error) => reportHydration('auth', error),
    },
  ),
);

export function useCurrentUser(): User | null {
  return useAuthStore(
    (state) => state.users.find((user) => user.id === state.currentUserId) ?? null,
  );
}
