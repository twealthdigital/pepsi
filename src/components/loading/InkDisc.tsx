import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { colors } from '../../theme/colors';

type Props = {
  size: number;
  scale: SharedValue<number>;
  /** Scale where the dot is still black. */
  dotScale: number;
};

/** Starts as a black dot, swells over the screen and turns blue while growing. */
export const InkDisc = memo(function InkDisc({ size, scale, dotScale }: Props) {
  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(scale.value, [dotScale, 0.3], [colors.black, colors.blue]),
    transform: [{ scale: scale.value }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.disc,
        { width: size, height: size, borderRadius: size / 2, marginLeft: -size / 2, marginTop: -size / 2 },
        style,
      ]}
    />
  );
});

const styles = StyleSheet.create({
  disc: { position: 'absolute', left: '50%', top: '50%' },
});
