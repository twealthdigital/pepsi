import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import type { DrinkCategory, PromoVideo } from '../../content/home';
import { VideoFill } from '../media/MediaFill';
import { Icon } from '../ui/Icon';

type Props = { promo: PromoVideo; onPress: (category: DrinkCategory) => void };

/** Same card style as PromoBanner, but as tall as the video itself so the whole clip shows, with a plain dark overlay. */
export const PromoVideoBanner = memo(function PromoVideoBanner({ promo, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${promo.eyebrow} ${promo.title}`}
      onPress={() => onPress(promo.category)}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.94 }]}
    >
      <VideoFill source={promo.source} poster={promo.poster} playing />
      <View pointerEvents="none" style={styles.scrim} />
      <View pointerEvents="none" style={styles.copy}>
        <View style={styles.top}>
          <Text style={styles.eyebrow}>{promo.eyebrow}</Text>
          <Text style={styles.title}>{promo.title}</Text>
        </View>
        <View style={styles.ctaRow}>
          <Text style={styles.cta}>{promo.cta}</Text>
          <Icon name="chevronRight" size={14} color={colors.white} strokeWidth={2.6} />
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 420, alignSelf: 'center', aspectRatio: 480 / 854, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.black },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.black, opacity: 0.72 },
  copy: { ...StyleSheet.absoluteFill, padding: 18, justifyContent: 'space-between' },
  top: { gap: 4 },
  eyebrow: { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1.6, color: 'rgba(255,255,255,0.8)' },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 24, color: colors.white, includeFontPadding: false },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cta: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.white },
});
