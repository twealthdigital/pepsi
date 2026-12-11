import { memo } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { Icon } from '../ui/Icon';

type Tone = 'light' | 'dark' | 'glass';

type Props = {
  tone?: Tone;
  label?: string;
  style?: StyleProp<ViewStyle>;
};

const TONES: Record<Tone, { bg: string; fg: string; border: string }> = {
  light: { bg: colors.ice, fg: '#9AA6BF', border: colors.line },
  dark: { bg: colors.blueDeep, fg: 'rgba(255,255,255,0.5)', border: 'rgba(255,255,255,0.16)' },
  glass: { bg: 'rgba(255,255,255,0.14)', fg: 'rgba(255,255,255,0.75)', border: 'rgba(255,255,255,0.4)' },
};

/** Blank slot for a photo that has not been supplied yet. Fills its parent. */
export const MediaPlaceholder = memo(function MediaPlaceholder({ tone = 'light', label = 'Photo', style }: Props) {
  const t = TONES[tone];
  return (
    <View style={[styles.box, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      <Icon name="image" size={22} color={t.fg} strokeWidth={1.8} />
      <Text style={[styles.label, { color: t.fg }]}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  box: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  label: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 0.6 },
});
