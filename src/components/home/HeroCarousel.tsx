import { memo, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { HERO_SLIDES, type HeroSlide } from '../../content/home';
import { ImageFill, VideoFill } from '../media/MediaFill';
import { MediaPlaceholder } from './MediaPlaceholder';

const ADVANCE_MS = 5600;
const HEIGHT = 184;

type Props = { onCta: (slide: HeroSlide) => void };

/** Rounded banner that cycles through slides. Only the visible slide is mounted, so only one video plays. */
export const HeroCarousel = memo(function HeroCarousel({ onCta }: Props) {
  const [index, setIndex] = useState(0);
  const slide = HERO_SLIDES[index];

  // Depends on index, so tapping a dot restarts the timer.
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), ADVANCE_MS);
    return () => clearInterval(t);
  }, [index]);

  const hasMedia = slide.media.kind !== 'none';

  return (
    <View style={styles.card}>
      <Animated.View key={slide.id} entering={FadeIn.duration(320)} exiting={FadeOut.duration(220)} style={StyleSheet.absoluteFill}>
        {slide.media.kind === 'video' && <VideoFill source={slide.media.source} poster={slide.media.poster} playing />}
        {slide.media.kind === 'image' && <ImageFill source={slide.media.source} />}
        {hasMedia && <View pointerEvents="none" style={styles.scrim} />}

        {slide.photo ? (
          <Image source={slide.photo} style={styles.photo} contentFit="cover" />
        ) : slide.photoSlot ? (
          <View style={styles.photoSlot}>
            <MediaPlaceholder tone="glass" label="Photo" style={styles.photoSlotFill} />
          </View>
        ) : null}

        <View style={styles.copy}>
          <View style={styles.tag}>
            <View style={styles.tagDot} />
            <Text style={styles.tagText}>{slide.tag}</Text>
          </View>
          <Text style={styles.title}>{slide.title}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={slide.cta}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onCta(slide);
            }}
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] }]}
          >
            <Text style={styles.ctaText}>{slide.cta}</Text>
          </Pressable>
        </View>
      </Animated.View>

      <View style={styles.dots}>
        {HERO_SLIDES.map((s, i) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`Show slide ${i + 1}`}
            hitSlop={8}
            onPress={() => setIndex(i)}
            style={[styles.dot, i === index && styles.dotOn]}
          />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { height: HEIGHT, borderRadius: 26, overflow: 'hidden', backgroundColor: colors.blue },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.black, opacity: 0.38 },
  photo: { position: 'absolute', top: 0, right: 0, bottom: 0, width: '55%' },
  photoSlot: { position: 'absolute', top: 14, right: 14, bottom: 14, width: '40%' },
  photoSlotFill: { borderRadius: 20 },
  copy: { flex: 1, padding: 18, justifyContent: 'center', gap: 10, maxWidth: '62%' },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.22)',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.red },
  tagText: { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1.2, color: colors.white },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 28, color: colors.white, includeFontPadding: false },
  cta: {
    alignSelf: 'flex-start',
    height: 38,
    paddingHorizontal: 20,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.blue },
  dots: { position: 'absolute', right: 16, bottom: 14, flexDirection: 'row', gap: 5, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.55)' },
  dotOn: { width: 18, backgroundColor: colors.white },
});
