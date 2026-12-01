import { memo, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useReveal } from '../../hooks/useReveal';

type Props = {
  active: boolean;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Wraps content in a staggered rise on entrance. */
export const Reveal = memo(function Reveal({ active, delay = 0, distance = 40, style, children }: Props) {
  const { style: anim } = useReveal(active, delay, distance);
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
});
