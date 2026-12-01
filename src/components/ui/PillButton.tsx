import { memo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { colors, type ColorName } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';

type Props = {
  label: string;
  onPress: () => void;
  color?: ColorName;
  textColor?: ColorName;
  arrow?: boolean;
  /** Swaps the arrow for a spinner and ignores presses. */
  loading?: boolean;
  /** 0..1. Slides the arrow to the right end of the button as it climbs. */
  slide?: SharedValue<number>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Solid pill that squishes on press. */
export const PillButton = memo(function PillButton({
  label,
  onPress,
  color = 'red',
  textColor = 'white',
  arrow = true,
  loading = false,
  slide,
}: Props) {
  const s = useSharedValue(1);
  const [box, setBox] = useState({ w: 0, arrowX: 0 });
  const arrowSlide = useAnimatedStyle(() => {
    const travel = Math.max(0, box.w - 8 - 44 - box.arrowX);
    const p = slide ? Math.min(1, slide.value / 0.35) : 0;
    return { transform: [{ translateX: p * travel }] };
  });
  const style = useAnimatedStyle(() => ({
    transform: [{ scaleX: s.value }, { scaleY: 1 - (1 - s.value) * 0.6 }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={loading ? undefined : onPress}
      disabled={loading}
      onLayout={(e) => setBox((b) => ({ ...b, w: e.nativeEvent.layout.width }))}
      onPressIn={() => {
        s.value = withSpring(0.92, springs.press);
      }}
      onPressOut={() => {
        s.value = withSpring(1, springs.press);
      }}
      style={[styles.button, { backgroundColor: colors[color] }, style]}
    >
      <Text style={[styles.label, { color: colors[textColor] }]}>{label}</Text>
      {(arrow || loading) && (
        <Animated.View
          onLayout={(e) => setBox((b) => ({ ...b, arrowX: e.nativeEvent.layout.x }))}
          style={[styles.arrow, { backgroundColor: colors[textColor] }, arrowSlide]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors[color]} />
          ) : (
            <Text style={[styles.arrowGlyph, { color: colors[color] }]}>→</Text>
          )}
        </Animated.View>
      )}
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  button: {
    height: 60,
    borderRadius: 30,
    paddingLeft: 26,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  label: { fontFamily: fonts.display, fontSize: 17, includeFontPadding: false },
  arrow: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  arrowGlyph: { fontFamily: fonts.bodyStrong, fontSize: 20, includeFontPadding: false },
});
