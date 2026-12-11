import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import type { Promo } from '../../content/home';
import { Icon } from '../ui/Icon';

type Props = { promo: Promo; height?: number; onPress: (promo: Promo) => void };

export const PromoBanner = memo(function PromoBanner({ promo, height = 178, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${promo.eyebrow} ${promo.title}`}
      onPress={() => onPress(promo)}
      style={({ pressed }) => [styles.card, { height }, pressed && { opacity: 0.94 }]}
    >
      {promo.image && <Image source={promo.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} />}
      <View pointerEvents="none" style={styles.scrim} />
      <View style={styles.copy}>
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
  card: { borderRadius: 24, overflow: 'hidden', backgroundColor: colors.blueDeep, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.blueDeep, opacity: 0.6 },
  copy: { flex: 1, padding: 18, justifyContent: 'space-between' },
  top: { gap: 4 },
  eyebrow: { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1.6, color: 'rgba(255,255,255,0.8)' },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 24, color: colors.white, includeFontPadding: false },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cta: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.white },
});
