import { create } from 'zustand';

export type Stage = 'loading' | 'onboarding' | 'auth' | 'home';

type AppState = {
  stage: Stage;
  setStage: (stage: Stage) => void;
};

export const useAppStore = create<AppState>((set) => ({
  stage: 'loading',
  setStage: (stage) => set({ stage }),
}));
