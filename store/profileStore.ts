import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { sortNewestFirst } from '@/lib/dates';
import { persistStorage, STORAGE_KEYS } from '@/lib/storage';
import { useAuthStore } from '@/store/authStore';
import { reportHydration } from '@/store/hydrationStore';
import type {
  BasicInfo,
  CardSide,
  Education,
  Experience,
  Profile,
  ProfileData,
  StoredImage,
} from '@/types';

interface PersistedProfiles {
  /** Keyed by user id, so several accounts can share one phone. */
  profiles: Record<string, Profile>;
  setupDone: Record<string, boolean>;
}

interface ProfileState extends PersistedProfiles {
  /** The last scanned profile. Held in memory only, never saved. */
  received: ProfileData | null;
  saveBasicInfo: (userId: string, info: BasicInfo) => void;
  saveEducation: (userId: string, entry: Education) => void;
  deleteEducation: (userId: string, entryId: string) => void;
  saveExperience: (userId: string, entry: Experience) => void;
  deleteExperience: (userId: string, entryId: string) => void;
  /** Passing no image removes it. */
  savePhoto: (userId: string, photo?: StoredImage) => void;
  /** Passing no image removes the company logo. */
  saveLogo: (userId: string, logo?: StoredImage) => void;
  /** Passing no image removes that side. */
  saveOfficeCard: (userId: string, side: CardSide, image?: StoredImage) => void;
  finishSetup: (userId: string) => void;
  setReceived: (profile: ProfileData | null) => void;
}

const emptyProfile = (userId: string): Profile => ({
  userId,
  fullName: '',
  title: '',
  address: '',
  workplace: '',
  yearsOfExperience: null,
  education: [],
  experience: [],
  updatedAt: new Date().toISOString(),
});

const upsert = <T extends { id: string }>(list: T[], entry: T): T[] =>
  list.some((item) => item.id === entry.id)
    ? list.map((item) => (item.id === entry.id ? entry : item))
    : [...list, entry];

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => {
      const update = (userId: string, change: (profile: Profile) => Partial<Profile>) =>
        set((state) => {
          const profile = state.profiles[userId] ?? emptyProfile(userId);
          const next = { ...profile, ...change(profile), updatedAt: new Date().toISOString() };
          return { profiles: { ...state.profiles, [userId]: next } };
        });

      return {
        profiles: {},
        setupDone: {},
        received: null,

        saveBasicInfo: (userId, info) => update(userId, () => info),
        saveEducation: (userId, entry) =>
          update(userId, (p) => ({ education: sortNewestFirst(upsert(p.education, entry)) })),
        deleteEducation: (userId, entryId) =>
          update(userId, (p) => ({ education: p.education.filter((e) => e.id !== entryId) })),
        saveExperience: (userId, entry) =>
          update(userId, (p) => ({ experience: sortNewestFirst(upsert(p.experience, entry)) })),
        deleteExperience: (userId, entryId) =>
          update(userId, (p) => ({ experience: p.experience.filter((e) => e.id !== entryId) })),
        savePhoto: (userId, photo) => update(userId, () => ({ photo })),
        saveLogo: (userId, logo) => update(userId, () => ({ logo })),
        saveOfficeCard: (userId, side, image) =>
          update(userId, (p) => ({ officeCard: { ...p.officeCard, [side]: image } })),
        finishSetup: (userId) =>
          set((state) => ({ setupDone: { ...state.setupDone, [userId]: true } })),
        setReceived: (received) => set({ received }),
      };
    },
    {
      name: STORAGE_KEYS.profiles,
      storage: persistStorage<PersistedProfiles>(),
      partialize: ({ profiles, setupDone }) => ({ profiles, setupDone }),
      onRehydrateStorage: () => (_state, error) => reportHydration('profiles', error),
    },
  ),
);

export function useCurrentProfile(): Profile | null {
  const userId = useAuthStore((state) => state.currentUserId);
  return useProfileStore((state) => (userId ? (state.profiles[userId] ?? null) : null));
}
