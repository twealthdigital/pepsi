import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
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
}: Props) {
  const s = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scaleX: s.value }, { scaleY: 1 - (1 - s.value) * 0.6 }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={loading ? undefined : onPress}
      disabled={loading}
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
        <View style={[styles.arrow, { backgroundColor: colors[textColor] }]}>
          {loading ? (
            <ActivityIndicator size="small" color={colors[color]} />
          ) : (
            <Text style={[styles.arrowGlyph, { color: colors[color] }]}>→</Text>
          )}
        </View>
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
