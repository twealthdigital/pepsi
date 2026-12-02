import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

type FizzBubble = {
  id: number;
  xRatio: number;
  size: number;
  duration: number;
  delay: number;
  wobble: number;
  opacity: number;
  tint: 'white' | 'red' | 'ice';
};

const FIZZ_SPECS: readonly FizzBubble[] = [
  { id: 1, xRatio: 0.08, size: 7, duration: 3600, delay: 0, wobble: 8, opacity: 0.35, tint: 'white' },
  { id: 2, xRatio: 0.16, size: 12, duration: 4400, delay: 500, wobble: 12, opacity: 0.28, tint: 'ice' },
  { id: 3, xRatio: 0.24, size: 5, duration: 3000, delay: 900, wobble: 6, opacity: 0.45, tint: 'white' },
  { id: 4, xRatio: 0.34, size: 10, duration: 4100, delay: 200, wobble: 10, opacity: 0.24, tint: 'red' },
  { id: 5, xRatio: 0.46, size: 6, duration: 3300, delay: 1400, wobble: 7, opacity: 0.4, tint: 'white' },
  { id: 6, xRatio: 0.56, size: 15, duration: 4900, delay: 700, wobble: 14, opacity: 0.2, tint: 'ice' },
  { id: 7, xRatio: 0.65, size: 8, duration: 3500, delay: 1100, wobble: 9, opacity: 0.38, tint: 'white' },
  { id: 8, xRatio: 0.72, size: 11, duration: 4200, delay: 300, wobble: 11, opacity: 0.28, tint: 'red' },
  { id: 9, xRatio: 0.79, size: 6, duration: 3100, delay: 1700, wobble: 7, opacity: 0.42, tint: 'white' },
  { id: 10, xRatio: 0.86, size: 14, duration: 4600, delay: 600, wobble: 13, opacity: 0.22, tint: 'ice' },
  { id: 11, xRatio: 0.92, size: 7, duration: 3400, delay: 1300, wobble: 8, opacity: 0.36, tint: 'white' },
  { id: 12, xRatio: 0.41, size: 9, duration: 3900, delay: 2100, wobble: 10, opacity: 0.3, tint: 'white' },
];

const TINT_MAP = {
  white: '#FFFFFF',
  ice: '#93C5FD',
  red: '#FF4D5A',
} as const;

const RisingBubble = memo(function RisingBubble({
  spec,
  width,
  height,
}: {
  spec: FizzBubble;
  width: number;
  height: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      spec.delay,
      withRepeat(withTiming(1, { duration: spec.duration, easing: Easing.linear }), -1, false),
    );
  }, [progress, spec.delay, spec.duration]);

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.12, 0.82, 1], [0, spec.opacity, spec.opacity, 0], 'clamp'),
      transform: [
        { translateY: interpolate(p, [0, 1], [height + spec.size, -spec.size * 2]) },
        { translateX: Math.sin(p * Math.PI * 3) * spec.wobble },
        { scale: interpolate(p, [0, 0.2, 0.9, 1], [0.5, 1, 1.08, 0.7]) },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bubble,
        {
          width: spec.size,
          height: spec.size,
          borderRadius: spec.size / 2,
          left: spec.xRatio * width,
          backgroundColor: TINT_MAP[spec.tint],
        },
        style,
      ]}
    />
  );
});

/** Continuous UI-thread carbonation fizz rising across the hero stage. */
export const HeroFizz = memo(function HeroFizz({ width, height }: { width: number; height: number }) {
  if (width <= 0 || height <= 0) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {FIZZ_SPECS.map((spec) => (
        <RisingBubble key={spec.id} spec={spec} width={width} height={height} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    top: 0,
  },
});
