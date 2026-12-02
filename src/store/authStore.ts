import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type User = { name: string; email: string };

type AuthState = {
  /** The signed in person. Saved on the device, so a reload keeps them signed in. */
  user: User | null;
  /** True once the saved session has been read back from storage. */
  hydrated: boolean;
  signIn: (user: User) => void;
  signOut: () => void;
};

/**
 * Session lives here and only leaves when signOut runs.
 * Only name and email are saved. The password is never stored.
 * When the real backend lands, store its token here instead (expo-secure-store on native).
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hydrated: false,
      signIn: (user) => set({ user }),
      signOut: () => set({ user: null }),
    }),
    {
      name: 'pepsi-session',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ user: s.user }),
      onRehydrateStorage: () => () => {
        // Runs on success and on a read error, so the app never waits forever.
        Promise.resolve().then(() => useAuthStore.setState({ hydrated: true }));
      },
    },
  ),
);

/** Sign in has no name field, so borrow one from the email: "sam.lee@x.com" becomes "Sam Lee". */
export function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? '';
  const words = local.split(/[._-]+/).filter(Boolean);
  if (words.length === 0) return 'Friend';
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
