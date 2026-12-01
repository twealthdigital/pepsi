import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { easings } from '../../theme/motion';
import type { OnboardingSlideData } from '../../content/onboarding';
import { MediaFill } from '../media/MediaFill';
import { Chip } from '../ui/Chip';
import { PillButton } from '../ui/PillButton';
import { PaginationPills } from '../ui/PaginationPills';
import { Reveal } from '../ui/Reveal';
import { KineticHeadline } from './KineticHeadline';

type Props = {
  data: OnboardingSlideData;
  index: number;
  count: number;
  width: number;
  height: number;
  scrollX: SharedValue<number>;
  /** This slide is the visible one and the intro has finished. */
  active: boolean;
  /** Close enough to the viewport to hold heavy media. */
  mounted: boolean;
  onNext: (index: number) => void;
  /** 0..1. Lifts the white sheet up and off the screen to reveal the media. */
  leave: SharedValue<number>;
};

const MEDIA_BLEED = 0.15; // extra width each side so parallax never shows an edge
const MEDIA_SHIFT = 0.15;
const SHEET_SHIFT = 0.35;

export const OnboardingSlide = memo(function OnboardingSlide({
  data,
  index,
  count,
  width,
  height,
  scrollX,
  active,
  mounted,
  onNext,
  leave,
}: Props) {
  const insets = useSafeAreaInsets();
  const hasMedia = data.media.kind !== 'none';
  const zoom = useSharedValue(0);

  useEffect(() => {
    zoom.value = active ? withTiming(1, { duration: 1100, easing: easings.swell }) : withTiming(0, { duration: 150 });
  }, [active, zoom]);

  const mediaStyle = useAnimatedStyle(() => {
    const delta = scrollX.value - index * width;
    return {
      // Hide media entirely once this page is fully off screen so no neighbour edge can show through.
      opacity: Math.abs(delta) >= width ? 0 : 1,
      transform: [
        {
          translateX: interpolate(
            delta,
            [-width, 0, width],
            [-width * MEDIA_SHIFT, 0, width * MEDIA_SHIFT],
            'clamp',
          ),
        },
        { scale: interpolate(zoom.value, [0, 1], [1.14, 1]) },
      ],
    };
  });

  const sheetStyle = useAnimatedStyle(() => {
    const delta = scrollX.value - index * width;
    return {
      transform: [
        {
          translateX: interpolate(
            delta,
            [-width, 0, width],
            [width * SHEET_SHIFT, 0, -width * SHEET_SHIFT],
            'clamp',
          ),
        },
        { translateY: -leave.value * (height + 40) },
      ],
    };
  });

  const bg = data.background === 'blue' ? colors.blue : colors.white;

  return (
    <View style={[styles.page, { width, height, backgroundColor: bg }]}>
      {hasMedia && (
        <Animated.View
          style={[styles.media, { left: -width * MEDIA_BLEED, width: width * (1 + MEDIA_BLEED * 2) }, mediaStyle]}
        >
          {mounted && <MediaFill media={data.media} playing={active} />}
        </Animated.View>
      )}

      {data.headline && (
        <View style={[styles.headline, { top: insets.top + Math.min(height * 0.22, 200) }]}>
          <KineticHeadline words={data.headline} active={active} width={width} />
        </View>
      )}

      <Animated.View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 20 }, sheetStyle]}>
        <Reveal active={active} delay={0} distance={24}>
          <Chip label={data.eyebrow} />
        </Reveal>
        <Reveal active={active} delay={70} distance={30}>
          <Text style={styles.title}>{data.title}</Text>
        </Reveal>
        <Reveal active={active} delay={140} distance={30}>
          <Text style={styles.body}>{data.body}</Text>
        </Reveal>
        <Reveal active={active} delay={210} distance={30} style={styles.controls}>
          <PaginationPills count={count} scrollX={scrollX} pageWidth={width} active="red" idle="ice" />
          <PillButton label={data.cta} color={data.ctaColor} onPress={() => onNext(index)} />
        </Reveal>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  page: { overflow: 'hidden', backgroundColor: colors.white },
  media: { position: 'absolute', top: 0, bottom: 0 },
  headline: { position: 'absolute', left: 0, right: 0 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 28,
    paddingHorizontal: 24,
    gap: 12,
  },
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: colors.blue, includeFontPadding: false },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.black },
  controls: { marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
