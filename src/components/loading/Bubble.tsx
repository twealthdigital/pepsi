import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { TIMELINE, type BubbleSpec } from '../../content/loading';

type Props = { spec: BubbleSpec; width: number; height: number };

/** One fizz bubble: rises with a sine wobble. Fully UI thread, one shared value. */
export const Bubble = memo(function Bubble({ spec, width, height }: Props) {
  const p = useSharedValue(0);
  const { size, wobble } = spec;

  useEffect(() => {
    p.value = withDelay(TIMELINE.bubbles + spec.delay, withTiming(1, { duration: spec.duration, easing: Easing.linear }));
  }, [p, spec.delay, spec.duration]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(p.value, [0, 1], [height + size, -size * 2]) },
      { translateX: Math.sin(p.value * 9) * wobble },
      { scale: interpolate(p.value, [0, 0.06], [0, 1], 'clamp') },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bubble,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          left: spec.x * width - size / 2,
          backgroundColor: spec.color === 'red' ? colors.red : colors.white,
        },
        style,
      ]}
    />
  );
});

const styles = StyleSheet.create({
  bubble: { position: 'absolute', top: 0 },
});
