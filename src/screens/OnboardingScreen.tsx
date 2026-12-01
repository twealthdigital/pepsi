import { memo, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  interpolate,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, Text } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { onboardingSlides } from '../content/onboarding';
import { useOnboardingStore } from '../store/onboardingStore';
import { useAppStore } from '../store/appStore';
import { OnboardingSlide } from '../components/onboarding/OnboardingSlide';
import { Logo } from '../components/ui/Logo';

const LAST = onboardingSlides.length - 1;

type Props = {
  /** False while the loading screen is on top. Keeps videos warm but holds entrances. */
  ready: boolean;
  /** True once the person heads to auth. The sheet lifts away, then the screen fades out. */
  leaving?: boolean;
  /** Called when the exit has fully finished and this screen can unmount. */
  onLeft?: () => void;
};

const LIFT_MS = 480;
const FADE_DELAY = 360;
const FADE_MS = 420;

export const OnboardingScreen = memo(function OnboardingScreen({ ready, leaving = false, onLeft }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const activeIndex = useOnboardingStore((s) => s.index);
  const setIndex = useOnboardingStore((s) => s.setIndex);
  const setStage = useAppStore((s) => s.setStage);

  const scrollX = useSharedValue(0);
  const leave = useSharedValue(0);
  const fade = useSharedValue(0);
  const scrollRef = useRef<Animated.ScrollView>(null);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  useAnimatedReaction(
    () => Math.round(scrollX.value / width),
    (page, prev) => {
      if (page !== prev) scheduleOnRN(setIndex, page);
    },
    [width],
  );

  useEffect(() => {
    if (ready) Haptics.selectionAsync().catch(() => {});
  }, [activeIndex, ready]);

  useEffect(() => {
    if (!leaving) return;
    leave.value = withTiming(1, { duration: LIFT_MS, easing: Easing.bezier(0.5, 0, 0.1, 1) });
    fade.value = withDelay(
      FADE_DELAY,
      withTiming(1, { duration: FADE_MS, easing: Easing.out(Easing.quad) }, (finished) => {
        if (finished && onLeft) scheduleOnRN(onLeft);
      }),
    );
  }, [leaving, leave, fade, onLeft]);

  const rootStyle = useAnimatedStyle(() => ({ opacity: 1 - fade.value }));
  const headerStyle = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, leave.value * 3) }));

  const onNext = useCallback(
    (i: number) => {
      if (i < LAST) scrollRef.current?.scrollTo({ x: (i + 1) * width, animated: true });
      else setStage('auth');
    },
    [width, setStage],
  );

  const onSkip = useCallback(() => setStage('auth'), [setStage]);

  const skipStyle = useAnimatedStyle(() => {
    const s = interpolate(scrollX.value, [(LAST - 1) * width, LAST * width], [1, 0], 'clamp');
    return { transform: [{ scale: s }] };
  });

  return (
    <Animated.View style={[styles.root, rootStyle]} pointerEvents={leaving ? 'none' : 'auto'}>
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        decelerationRate="fast"
        onScroll={onScroll}
      >
        {onboardingSlides.map((slide, i) => (
          <OnboardingSlide
            key={slide.id}
            data={slide}
            index={i}
            count={onboardingSlides.length}
            width={width}
            height={height}
            scrollX={scrollX}
            active={ready && i === activeIndex}
            mounted={Math.abs(i - activeIndex) <= 1}
            onNext={onNext}
            leave={leave}
          />
        ))}
      </Animated.ScrollView>

      <Animated.View style={[styles.header, { top: insets.top + 12 }, headerStyle]} pointerEvents="box-none">
        <Logo size={44} />
        <Animated.View style={skipStyle}>
          <Pressable onPress={onSkip} accessibilityRole="button" accessibilityLabel="Skip onboarding" style={styles.skip}>
            <Text style={styles.skipText}>SKIP</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  header: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skip: { backgroundColor: colors.black, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999 },
  skipText: { color: colors.white, fontFamily: fonts.bodyStrong, fontSize: 12, letterSpacing: 1.6 },
});
