import { create } from 'zustand';

type OnboardingState = {
  index: number;
  setIndex: (index: number) => void;
  reset: () => void;
};

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  index: 0,
  // Guarded so scroll events never trigger redundant renders.
  setIndex: (index) => {
    if (get().index !== index) set({ index });
  },
  reset: () => set({ index: 0 }),
}));
