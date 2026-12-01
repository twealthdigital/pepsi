import { Easing, type WithSpringConfig } from 'react-native-reanimated';

export const springs = {
  pop: { damping: 11, stiffness: 190, mass: 0.7 } satisfies WithSpringConfig,
  drop: { damping: 9, stiffness: 150, mass: 0.8 } satisfies WithSpringConfig,
  soft: { damping: 18, stiffness: 160, mass: 0.9 } satisfies WithSpringConfig,
  press: { damping: 14, stiffness: 420, mass: 0.5 } satisfies WithSpringConfig,
};

export const easings = {
  swell: Easing.bezier(0.2, 0.9, 0.25, 1),
  wipe: Easing.bezier(0.7, 0, 0.2, 1),
};
