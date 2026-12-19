import type { DemoUser } from '@/lib/demoUsers';
import { useAuthStore } from '@/store/authStore';
import { useProfileStore } from '@/store/profileStore';

/** Signs in as a ready-made person, creating them on this device the first time. */
export function logInAsDemo({ id, email, profile }: DemoUser) {
  const now = new Date().toISOString();

  // Profile first, so the app already has it when the session starts.
  useProfileStore.setState((state) => ({
    // An existing profile is left alone, so edits made to it are kept.
    profiles: state.profiles[id]
      ? state.profiles
      : { ...state.profiles, [id]: { ...profile, userId: id, updatedAt: now } },
    setupDone: { ...state.setupDone, [id]: true },
  }));

  useAuthStore.setState((state) => ({
    users: state.users.some((user) => user.id === id)
      ? state.users
      : // No password: these accounts can only be entered with their button.
        [...state.users, { id, email, passwordHash: '', salt: '', createdAt: now }],
    currentUserId: id,
  }));
}
