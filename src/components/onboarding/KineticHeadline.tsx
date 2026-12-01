import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { Reveal } from '../ui/Reveal';

type Props = { words: readonly string[]; active: boolean; width: number };

// Per word treatment: solid tag colors only.
const TAGS = [
  { bg: colors.black, rotate: '0deg' },
  { bg: colors.red, rotate: '-4deg' },
  { bg: colors.white, rotate: '2deg', fg: colors.blue },
] as const;

/** Giant stacked words that slam in one by one. */
export const KineticHeadline = memo(function KineticHeadline({ words, active, width }: Props) {
  const fontSize = Math.min(84, width * 0.18);
  return (
    <View style={styles.wrap}>
      {words.map((word, i) => {
        const tag = TAGS[i % TAGS.length];
        const fg = 'fg' in tag ? tag.fg : colors.white;
        return (
          <Reveal key={word} active={active} delay={120 + i * 130} distance={90} style={styles.line}>
            <View style={[styles.tag, tag.bg ? { backgroundColor: tag.bg } : null, { transform: [{ rotate: tag.rotate }] }]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.word, { fontSize, lineHeight: fontSize * 1.02, color: fg }]}
              >
                {word}
              </Text>
            </View>
          </Reveal>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 4, paddingHorizontal: 24 },
  line: { alignSelf: 'flex-start' },
  tag: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  word: { fontFamily: fonts.display, includeFontPadding: false },
});
