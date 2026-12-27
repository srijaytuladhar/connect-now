import { DEMO_USERS, type DemoUser } from '@/lib/demoUsers';
import { isSamePerson, useContactsStore } from '@/store/contactsStore';
import { useAuthStore } from '@/store/authStore';
import { useProfileStore } from '@/store/profileStore';
import type { Profile, StoredImage } from '@/types';

/** Signs in as a ready-made person, creating them on this device the first time. */
const isBundled = (image?: StoredImage) => !image || image.uri.startsWith('bundled:');

export function logInAsDemo({ id, email, profile }: DemoUser) {
  const now = new Date().toISOString();

  // Profile first, so the app already has it when the session starts.
  useProfileStore.setState((state) => ({
    // Edits are kept: an existing profile only gains details it has never had, such as ones
    // added to the demo people in a later version.
    profiles: {
      ...state.profiles,
      // Undefined the first time, so the cast lets the defaults above count.
      [id]: {
        ...profile,
        userId: id,
        updatedAt: now,
        ...(state.profiles[id] as Profile | undefined),
        // The sample photo always wins over an earlier sample, but not over one the user picked.
        ...(isBundled(state.profiles[id]?.photo) ? { photo: profile.photo } : {}),
      },
    },
    setupDone: { ...state.setupDone, [id]: true },
  }));

  // The demo people know each other: whenever one logs in, the other is in their contacts.
  // An existing contact is left as it is, so it is never duplicated or overwritten.
  for (const other of DEMO_USERS) {
    if (other.id === id) continue;
    const saved = useContactsStore.getState().contacts[id] ?? [];
    const profileData = { ...other.profile, updatedAt: now };
    const existing = saved.find((contact) => isSamePerson(contact.profile, profileData));
    // A contact saved with no photo, or an older sample one, is refreshed to the current photo.
    if (!existing || (isBundled(existing.profile.photo) && existing.profile.photo?.uri !== profileData.photo?.uri)) {
      useContactsStore.getState().saveContact(id, profileData);
    }
  }

  useAuthStore.setState((state) => ({
    users: state.users.some((user) => user.id === id)
      ? state.users
      : // No password: these accounts can only be entered with their button.
        [...state.users, { id, email, passwordHash: '', salt: '', createdAt: now }],
    currentUserId: id,
  }));
}
