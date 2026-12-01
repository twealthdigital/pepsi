import { memo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors, type ColorName } from '../../theme/colors';
import { fonts } from '../../theme/typography';

type Props = { color?: ColorName; size?: number };

/** Wordmark slot. Swap the Text for your official logo asset in one place. */
export const Logo = memo(function Logo({ color = 'blue', size = 18 }: Props) {
  return <Text style={[styles.text, { color: colors[color], fontSize: size }]}>PEPSI</Text>;
});

const styles = StyleSheet.create({
  text: { fontFamily: fonts.display, letterSpacing: 1, includeFontPadding: false },
});
