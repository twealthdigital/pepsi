import { memo, useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { springs } from '../../theme/motion';
import { Logo } from '../ui/Logo';

type Props = { delay: number; travel: number; size: number };

/** The Pepsi globe drops in and lands with a squash and stretch. */
export const DropLogo = memo(function DropLogo({ delay, travel, size }: Props) {
  const y = useSharedValue(-travel);
  const squash = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(delay, withSpring(0, springs.drop));
    squash.value = withDelay(delay + 250, withSequence(withTiming(1, { duration: 70 }), withSpring(0, springs.pop)));
  }, [y, squash, delay]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: y.value },
      { scaleY: 1 - 0.14 * squash.value },
      { scaleX: 1 + 0.1 * squash.value },
    ],
  }));

  return (
    <Animated.View style={[{ transformOrigin: 'bottom' }, style]}>
      <Logo size={size} />
    </Animated.View>
  );
});
