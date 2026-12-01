import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';

type Props = { char: string; delay: number; travel: number; fontSize: number };

/** A letter that drops in, lands with a squash and stretch. */
export const DropLetter = memo(function DropLetter({ char, delay, travel, fontSize }: Props) {
  const y = useSharedValue(-travel);
  const squash = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(delay, withSpring(0, springs.drop));
    squash.value = withDelay(delay + 250, withSequence(withTiming(1, { duration: 70 }), withSpring(0, springs.pop)));
  }, [y, squash, delay]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: y.value },
      { scaleY: 1 - 0.2 * squash.value },
      { scaleX: 1 + 0.14 * squash.value },
    ],
  }));

  return (
    <Animated.Text style={[styles.letter, { fontSize, lineHeight: fontSize * 1.05 }, style]}>{char}</Animated.Text>
  );
});

const styles = StyleSheet.create({
  letter: {
    color: colors.white,
    fontFamily: fonts.display,
    includeFontPadding: false,
    transformOrigin: 'bottom',
  },
});
