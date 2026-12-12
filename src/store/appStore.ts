import { create } from 'zustand';

export type Stage = 'loading' | 'onboarding' | 'auth' | 'home';

type AppState = {
  stage: Stage;
  setStage: (stage: Stage) => void;
  /** Google / Apple sign in is playing its white cover and bubble wave. Home is revealed instead of slid in. */
  handoff: boolean;
  setHandoff: (on: boolean) => void;
};

export const useAppStore = create<AppState>((set) => ({
  stage: 'loading',
  setStage: (stage) => set({ stage }),
  handoff: false,
  setHandoff: (handoff) => set({ handoff }),
}));
