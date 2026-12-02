import { memo, useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { easings, springs } from '../../theme/motion';
import { HERO_DROPS, type HeroDrop } from '../../content/home';
import { HeroFizz } from './HeroFizz';
import { Icon } from '../ui/Icon';
import { HEADER_ROW } from './HomeHeader';

type Props = {
  onGrabDrop: (drop: HeroDrop) => void;
  onPopBurst: () => void;
};

const AUTO_ADVANCE_MS = 6800;
const WEB_TOP_FLOOR = 16;

/**
 * Dynamic, animated Pepsi Hero Banner:
 * - Color-reactive electric stage with sweeping SVG Pepsi wave ribbons
 * - Continuous UI-thread rising carbonation fizz bubbles
 * - Levitating condensation-covered can showcase with tap-to-pop shockwave
 * - Kinetic stacked typography + tactile CTA + interactive flavor switcher
 */
export const HeroBanner = memo(function HeroBanner({ onGrabDrop, onPopBurst }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  const [pausedAuto, setPausedAuto] = useState(false);

  const drop = HERO_DROPS[activeIndex];
  const isWide = width >= 760;
  const headerTop = Math.max(insets.top, Platform.OS === 'web' ? WEB_TOP_FLOOR : 0) + 10;
  const heroTopPad = headerTop + HEADER_ROW + 14;

  // Continuous ambient motion shared values
  const floatY = useSharedValue(0);
  const waveDrift = useSharedValue(0);
  const ringSpin = useSharedValue(0);

  // Per-slide entrance & progress
  const reveal = useSharedValue(1);
  const progress = useSharedValue(0);

  // Interactive tap-to-pop shockwave & button squish
  const shockwave = useSharedValue(0);
  const canKick = useSharedValue(1);
  const ctaSquish = useSharedValue(1);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(6, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    waveDrift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 5400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5400, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    ringSpin.value = withRepeat(withTiming(360, { duration: 24000, easing: Easing.linear }), -1, false);
  }, [floatY, waveDrift, ringSpin]);

  // Trigger entrance spring + progress bar whenever activeIndex changes
  useEffect(() => {
    reveal.value = 0;
    reveal.value = withSpring(1, springs.soft);

    progress.value = 0;
    if (!pausedAuto) {
      progress.value = withTiming(1, { duration: AUTO_ADVANCE_MS, easing: Easing.linear });
    }
  }, [activeIndex, pausedAuto, reveal, progress]);

  // Auto-cycle drops unless user took manual control
  useEffect(() => {
    if (pausedAuto) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_DROPS.length);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [pausedAuto]);

  const fireShockwave = useCallback(() => {
    shockwave.value = 0;
    shockwave.value = withTiming(1, { duration: 640, easing: easings.swell });
    canKick.value = withSequence(withSpring(1.09, springs.pop), withSpring(1, springs.soft));
    onPopBurst();
  }, [shockwave, canKick, onPopBurst]);

  const handleSelectDrop = useCallback((idx: number) => {
    if (idx === activeIndex) {
      fireShockwave();
      return;
    }
    Haptics.selectionAsync().catch(() => {});
    setPausedAuto(true);
    setActiveIndex(idx);
  }, [activeIndex, fireShockwave]);

  const handlePrimaryCta = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    fireShockwave();
    onGrabDrop(drop);
  }, [drop, fireShockwave, onGrabDrop]);

  const canAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: floatY.value + interpolate(reveal.value, [0, 1], [26, 0]) },
      { rotate: `${interpolate(floatY.value, [-8, 6], [-2.5, 2])}deg` },
      { scale: canKick.value * interpolate(reveal.value, [0, 1], [0.9, 1]) },
    ],
    opacity: interpolate(reveal.value, [0, 0.4], [0.25, 1], 'clamp'),
  }));

  const textAnimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(reveal.value, [0, 0.45], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(reveal.value, [0, 1], [22, 0]) }],
  }));

  const waveStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(waveDrift.value, [0, 1], [-18, 18]) },
      { scale: interpolate(waveDrift.value, [0, 1], [1, 1.04]) },
    ],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ringSpin.value}deg` }],
  }));

  const shockStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shockwave.value, [0, 0.12, 1], [0, 0.75, 0], 'clamp'),
    transform: [{ scale: interpolate(shockwave.value, [0, 1], [0.78, 1.75]) }],
  }));

  const ctaStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ctaSquish.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));

  const canWidth = isWide ? 240 : Math.min(184, Math.max(146, width * 0.41));
  const canHeight = Math.round(canWidth * 1.32);

  return (
    <View style={[styles.container, { backgroundColor: drop.bg, paddingTop: heroTopPad }]}>
      {/* Deep accent color wash layer */}
      <View pointerEvents="none" style={[styles.deepWash, { backgroundColor: drop.bgDeep }]} />

      {/* Animated sweeping Pepsi kinetic wave ribbons */}
      <Animated.View pointerEvents="none" style={[styles.waveWrap, waveStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 400 440" preserveAspectRatio="none">
          <Path
            d="M-30 220 C 90 120, 210 310, 430 150 L 430 440 L -30 440 Z"
            fill={drop.waveColor}
            opacity={0.34}
          />
          <Path
            d="M-30 295 C 120 225, 250 365, 430 235 L 430 440 L -30 440 Z"
            fill={drop.accent}
            opacity={0.28}
          />
        </Svg>
      </Animated.View>

      {/* Continuous UI-thread rising carbonation fizz */}
      <HeroFizz width={width} height={isWide ? 470 : 530} />

      <View style={[styles.inner, isWide && styles.innerWide]}>
        {/* Headline + CTA Column */}
        <Animated.View style={[styles.copyCol, isWide && styles.copyColWide, textAnimStyle]}>
          <View style={styles.kickerRow}>
            <Icon name="bolt" size={13} color={colors.white} strokeWidth={2.5} />
            <Text style={styles.kicker}>{drop.kicker}</Text>
          </View>

          <Text style={[styles.headline, isWide && styles.headlineWide]}>
            {drop.headline[0]}
            {'\n'}
            {drop.headline[1]}
          </Text>

          <Text style={styles.subcopy}>{drop.subcopy}</Text>

          <View style={styles.ctaRow}>
            <Animated.View style={ctaStyle}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={drop.cta}
                onPressIn={() => {
                  ctaSquish.value = withSpring(0.93, springs.press);
                }}
                onPressOut={() => {
                  ctaSquish.value = withSpring(1, springs.press);
                }}
                onPress={handlePrimaryCta}
                style={styles.primaryCta}
              >
                <Text style={styles.primaryCtaLabel}>{drop.cta}</Text>
                <View style={[styles.ctaArrowCircle, { backgroundColor: drop.accent }]}>
                  <Icon name="plus" size={16} color={colors.white} strokeWidth={2.6} />
                </View>
              </Pressable>
            </Animated.View>

            <View style={styles.statTextWrap}>
              <Text style={styles.statPrimary}>{drop.tempLabel}</Text>
              <Text style={styles.statSecondary}>{drop.sizeLabel}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Interactive Floating Cold Can / Pour Stage */}
        <View style={[styles.stageCol, isWide && styles.stageColWide]}>
          <Animated.View pointerEvents="none" style={[styles.orbitRing, { width: canWidth * 1.24, height: canWidth * 1.24 }, ringStyle]}>
            <Svg width="100%" height="100%" viewBox="0 0 200 200">
              <Circle
                cx={100}
                cy={100}
                r={92}
                stroke="rgba(255,255,255,0.28)"
                strokeWidth={2}
                strokeDasharray="10 12"
                fill="none"
              />
              <Circle
                cx={100}
                cy={100}
                r={76}
                stroke={drop.accent}
                strokeWidth={2.5}
                strokeDasharray="36 28"
                fill="none"
                opacity={0.75}
              />
            </Svg>
          </Animated.View>

          {/* Tap-to-pop radial shockwave */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.shockwave,
              {
                width: canWidth * 1.1,
                height: canWidth * 1.1,
                borderRadius: (canWidth * 1.1) / 2,
                borderColor: colors.white,
              },
              shockStyle,
            ]}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Pop ${drop.tabLabel} fizz animation`}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              fireShockwave();
            }}
          >
            <Animated.View style={[styles.canCard, { width: canWidth, height: canHeight }, canAnimStyle]}>
              <Image source={drop.poster} style={StyleSheet.absoluteFill} contentFit="cover" transition={220} />
              <View pointerEvents="none" style={styles.canGloss} />
              <View style={styles.canCaption}>
                <Text style={styles.canCaptionText}>TAP TO POP</Text>
              </View>
            </Animated.View>
          </Pressable>
        </View>
      </View>

      {/* Interactive Flavor Drop Switcher */}
      <View style={styles.switcher}>
        {HERO_DROPS.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => handleSelectDrop(idx)}
              style={[styles.switchTab, isActive && styles.switchTabActive]}
            >
              <Text style={[styles.switchLabel, isActive && styles.switchLabelActive]} numberOfLines={1}>
                {item.tabLabel}
              </Text>
              {isActive && !pausedAuto && (
                <Animated.View style={[styles.switchProgress, progressStyle]} />
              )}
              {isActive && pausedAuto && <View style={styles.switchProgressStatic} />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: 'hidden',
  },
  deepWash: {
    position: 'absolute',
    right: -60,
    bottom: -40,
    width: 340,
    height: 340,
    borderRadius: 170,
    opacity: 0.72,
  },
  waveWrap: {
    ...StyleSheet.absoluteFill,
    left: -20,
    right: -20,
  },
  inner: {
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
    gap: 22,
  },
  innerWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 32,
    paddingVertical: 14,
  },
  copyCol: {
    gap: 12,
  },
  copyColWide: {
    flex: 1.15,
    maxWidth: 560,
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kicker: {
    fontFamily: fonts.bodyStrong,
    fontSize: 11,
    letterSpacing: 2.1,
    color: colors.white,
    opacity: 0.9,
    includeFontPadding: false,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 43,
    letterSpacing: -0.8,
    color: colors.white,
    includeFontPadding: false,
  },
  headlineWide: {
    fontSize: 58,
    lineHeight: 59,
  },
  subcopy: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.86)',
    maxWidth: 440,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 6,
  },
  primaryCta: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    paddingLeft: 20,
    paddingRight: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: colors.black,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  primaryCtaLabel: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.black,
    includeFontPadding: false,
  },
  ctaArrowCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statTextWrap: {
    gap: 2,
  },
  statPrimary: {
    fontFamily: fonts.bodyStrong,
    fontSize: 13,
    color: colors.white,
    includeFontPadding: false,
  },
  statSecondary: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: 'rgba(255,255,255,0.72)',
    includeFontPadding: false,
  },
  stageCol: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  stageColWide: {
    flex: 0.85,
  },
  orbitRing: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shockwave: {
    position: 'absolute',
    borderWidth: 3,
  },
  canCard: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: colors.black,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.34)',
    shadowColor: colors.black,
    shadowOpacity: 0.45,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 14 },
    elevation: 14,
  },
  canGloss: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  canCaption: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(10, 10, 16, 0.72)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  canCaptionText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.white,
    includeFontPadding: false,
  },
  switcher: {
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
  },
  switchTab: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 10,
  },
  switchTabActive: {
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderColor: 'rgba(255,255,255,0.55)',
  },
  switchLabel: {
    fontFamily: fonts.bodyStrong,
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
    includeFontPadding: false,
  },
  switchLabelActive: {
    color: colors.white,
  },
  switchProgress: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    backgroundColor: colors.white,
    transformOrigin: 'left center',
  },
  switchProgressStatic: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    backgroundColor: colors.white,
  },
});
