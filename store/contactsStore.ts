import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createId } from '@/lib/crypto';
import { persistStorage, STORAGE_KEYS } from '@/lib/storage';
import { useAuthStore } from '@/store/authStore';
import { reportHydration } from '@/store/hydrationStore';
import type { Contact, ProfileData } from '@/types';

interface PersistedContacts {
  /** Keyed by user id, so each account on the phone has its own list. */
  contacts: Record<string, Contact[]>;
}

interface ContactsState extends PersistedContacts {
  /** Adds the person, or updates them if they are already saved. */
  saveContact: (userId: string, profile: ProfileData) => void;
  removeContact: (userId: string, contactId: string) => void;
  /** Where you first met them. An empty place clears it. */
  saveMetAt: (userId: string, contactId: string, place: string) => void;
}

const same = (a = '', b = '') => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Cards carry no account id, so a person is recognised by name plus one more detail: their
 * email, their phone number, or their title and workplace together.
 */
export const isSamePerson = (a: ProfileData, b: ProfileData) =>
  same(a.fullName, b.fullName) &&
  ((Boolean(a.email) && same(a.email, b.email)) ||
    (Boolean(a.phone) && same(a.phone, b.phone)) ||
    (same(a.title, b.title) && same(a.workplace, b.workplace)));

export const useContactsStore = create<ContactsState>()(
  persist(
    (set) => ({
      contacts: {},

      saveContact: (userId, profile) =>
        set((state) => {
          const list = state.contacts[userId] ?? [];
          const match = list.find((contact) => isSamePerson(contact.profile, profile));
          const next = match
            ? list.map((contact) => (contact === match ? { ...contact, profile } : contact))
            : [...list, { id: createId(), profile, savedAt: new Date().toISOString() }];
          return { contacts: { ...state.contacts, [userId]: next } };
        }),

      saveMetAt: (userId, contactId, place) =>
        set((state) => ({
          contacts: {
            ...state.contacts,
            [userId]: (state.contacts[userId] ?? []).map((c) =>
              c.id === contactId ? { ...c, metAt: place.trim() || undefined } : c,
            ),
          },
        })),

      removeContact: (userId, contactId) =>
        set((state) => ({
          contacts: {
            ...state.contacts,
            [userId]: (state.contacts[userId] ?? []).filter((c) => c.id !== contactId),
          },
        })),
    }),
    {
      name: STORAGE_KEYS.contacts,
      storage: persistStorage<PersistedContacts>(),
      partialize: ({ contacts }) => ({ contacts }),
      onRehydrateStorage: () => (_state, error) => reportHydration('contacts', error),
    },
  ),
);

const NONE: Contact[] = [];

export function useContacts(): Contact[] {
  const userId = useAuthStore((state) => state.currentUserId);
  return useContactsStore((state) => (userId ? (state.contacts[userId] ?? NONE) : NONE));
}
