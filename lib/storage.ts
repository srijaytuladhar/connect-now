import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

export const STORAGE_KEYS = {
  auth: 'profile-share/auth',
  profiles: 'profile-share/profiles',
  theme: 'profile-share/theme',
  contacts: 'profile-share/contacts',
} as const;

export function persistStorage<T>() {
  return createJSONStorage<T>(() => AsyncStorage);
}
