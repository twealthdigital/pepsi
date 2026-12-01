import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, type ColorName } from '../../theme/colors';
import { fonts } from '../../theme/typography';

type Props = { label: string; bg?: ColorName; fg?: ColorName };

export const Chip = memo(function Chip({ label, bg = 'black', fg = 'white' }: Props) {
  return (
    <View style={[styles.chip, { backgroundColor: colors[bg] }]}>
      <Text style={[styles.text, { color: colors[fg] }]}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  text: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 1.4 },
});
