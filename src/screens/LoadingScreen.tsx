import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { easings } from '../theme/motion';
import { BRAND_LETTERS, BUBBLES, TAGLINE, TIMELINE } from '../content/loading';
import { Disc } from '../components/loading/Disc';
import { InkDisc } from '../components/loading/InkDisc';
import { Bubble } from '../components/loading/Bubble';
import { DropLetter } from '../components/loading/DropLetter';

const DOT = 22;
const START_SCALE = 0.0001;

type Props = { onDone: () => void };

/**
 * Pop and fizz intro. Black dot pops, swells into blue, bubbles rise, letters drop,
 * then a red wipe and a white wipe hand over to onboarding. No bars, no spinners.
 */
export const LoadingScreen = memo(function LoadingScreen({ onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const size = useMemo(() => Math.ceil(Math.hypot(width, height)) + 4, [width, height]);
  const dotScale = DOT / size;
  const letterSize = Math.min(78, width * 0.17);

  const ink = useSharedValue(START_SCALE);
  const red = useSharedValue(START_SCALE);
  const white = useSharedValue(START_SCALE);
  const tag = useSharedValue(0);

  useEffect(() => {
    ink.value = withSequence(
      withTiming(dotScale, { duration: 260, easing: Easing.out(Easing.back(3)) }),
      withDelay(TIMELINE.swell - 260, withTiming(1, { duration: 850, easing: easings.swell })),
    );
    tag.value = withDelay(TIMELINE.tagline, withTiming(1, { duration: 450, easing: easings.swell }));
    red.value = withDelay(TIMELINE.redWipe, withTiming(1, { duration: 520, easing: easings.wipe }));
    white.value = withDelay(
      TIMELINE.whiteWipe,
      withTiming(1, { duration: 520, easing: easings.wipe }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );

    const ticks = [
      ...BRAND_LETTERS.map((_, i) => TIMELINE.letters + i * TIMELINE.letterStagger + 330),
      TIMELINE.redWipe + 200,
    ].map((t, i, all) =>
      setTimeout(
        () => Haptics.impactAsync(i === all.length - 1 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
        t,
      ),
    );
    return () => ticks.forEach(clearTimeout);
  }, [ink, red, white, tag, dotScale, onDone]);

  const tagStyle = useAnimatedStyle(() => ({
    opacity: tag.value,
    transform: [{ translateY: interpolate(tag.value, [0, 1], [16, 0]) }],
  }));

  return (
    <View style={styles.root} pointerEvents="auto">
      <InkDisc size={size} scale={ink} dotScale={dotScale} />

      {BUBBLES.map((b) => (
        <Bubble key={b.id} spec={b} width={width} height={height} />
      ))}

      <View style={styles.center} pointerEvents="none">
        <View style={styles.letters}>
          {BRAND_LETTERS.map((c, i) => (
            <DropLetter
              key={i}
              char={c}
              fontSize={letterSize}
              travel={height * 0.7}
              delay={TIMELINE.letters + i * TIMELINE.letterStagger}
            />
          ))}
        </View>
        <Animated.Text style={[styles.tagline, tagStyle]}>{TAGLINE}</Animated.Text>
      </View>

      <Disc size={size} color={colors.red} scale={red} />
      <Disc size={size} color={colors.white} scale={white} />
    </View>
  );
});

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: colors.white, overflow: 'hidden' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  letters: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  tagline: {
    marginTop: 18,
    color: colors.white,
    fontFamily: fonts.bodyStrong,
    fontSize: 12,
    letterSpacing: 4,
  },
});
