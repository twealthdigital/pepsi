import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

type Props = {
  size: number;
  color: string;
  scale: SharedValue<number>;
};

/** Solid circle centered on screen, driven only by a scale value on the UI thread. */
export const Disc = memo(function Disc({ size, color, scale }: Props) {
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.disc,
        { width: size, height: size, borderRadius: size / 2, marginLeft: -size / 2, marginTop: -size / 2, backgroundColor: color },
        style,
      ]}
    />
  );
});

const styles = StyleSheet.create({
  disc: { position: 'absolute', left: '50%', top: '50%' },
});
