import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type User = { name: string; email: string };

type AuthState = {
  /** The signed in person. Lives in memory only, so every reload or reopen starts signed out. */
  user: User | null;
  /** Always true now: there is no saved session to wait for. Kept so the boot check in App stays simple. */
  hydrated: boolean;
  signIn: (user: User) => void;
  signOut: () => void;
};

/**
 * Session is memory only on purpose. Reloading or reopening the app signs the person out and plays the
 * load screen into onboarding and sign in. When the real backend lands, keep this rule or store its token in
 * expo-secure-store only if "stay signed in" is wanted again.
 */
export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  hydrated: true,
  signIn: (user) => set({ user }),
  signOut: () => set({ user: null }),
}));

// Earlier builds saved the session on the device. Clear it so nobody is signed back in by an old copy.
AsyncStorage.removeItem('pepsi-session').catch(() => {});

/** Sign in has no name field, so borrow one from the email: "sam.lee@x.com" becomes "Sam Lee". */
export function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? '';
  const words = local.split(/[._-]+/).filter(Boolean);
  if (words.length === 0) return 'Friend';
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
