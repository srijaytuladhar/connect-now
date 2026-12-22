import type { DemoUser } from '@/lib/demoUsers';
import { useAuthStore } from '@/store/authStore';
import { useProfileStore } from '@/store/profileStore';
import type { Profile } from '@/types';

/** Signs in as a ready-made person, creating them on this device the first time. */
export function logInAsDemo({ id, email, profile }: DemoUser) {
  const now = new Date().toISOString();

  // Profile first, so the app already has it when the session starts.
  useProfileStore.setState((state) => ({
    // Edits are kept: an existing profile only gains details it has never had, such as ones
    // added to the demo people in a later version.
    profiles: {
      ...state.profiles,
      // Undefined the first time, so the cast lets the defaults above count.
      [id]: { ...profile, userId: id, updatedAt: now, ...(state.profiles[id] as Profile | undefined) },
    },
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
