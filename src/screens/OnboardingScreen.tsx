import { memo, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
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
};

export const OnboardingScreen = memo(function OnboardingScreen({ ready }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const activeIndex = useOnboardingStore((s) => s.index);
  const setIndex = useOnboardingStore((s) => s.setIndex);
  const setStage = useAppStore((s) => s.setStage);

  const scrollX = useSharedValue(0);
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
    <View style={styles.root}>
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
          />
        ))}
      </Animated.ScrollView>

      <View style={[styles.header, { top: insets.top + 12 }]} pointerEvents="box-none">
        <View style={styles.logoChip}>
          <Logo color="blue" size={16} />
        </View>
        <Animated.View style={skipStyle}>
          <Pressable onPress={onSkip} accessibilityRole="button" accessibilityLabel="Skip onboarding" style={styles.skip}>
            <Text style={styles.skipText}>SKIP</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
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
  logoChip: { backgroundColor: colors.white, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999 },
  skip: { backgroundColor: colors.black, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999 },
  skipText: { color: colors.white, fontFamily: fonts.bodyStrong, fontSize: 12, letterSpacing: 1.6 },
});
