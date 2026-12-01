import { useEffect } from 'react';
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { springs } from '../theme/motion';

/** Springs a 0..1 value in when `active` flips true, resets when it flips false. */
export function useReveal(active: boolean, delay = 0, distance = 40) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = active ? withDelay(delay, withSpring(1, springs.soft)) : withTiming(0, { duration: 120 });
  }, [active, delay, t]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.35], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(t.value, [0, 1], [distance, 0]) }],
  }));

  return { t, style };
}
