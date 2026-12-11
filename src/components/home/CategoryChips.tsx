import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { DRINK_CATEGORIES, type DrinkCategory } from '../../content/home';

type Props = { active: DrinkCategory; onChange: (c: DrinkCategory) => void; inset: number };

export const CategoryChips = memo(function CategoryChips({ active, onChange, inset }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.row, { paddingHorizontal: inset }]}
      style={{ marginHorizontal: -inset }}
    >
      {DRINK_CATEGORIES.map((c) => {
        const on = c === active;
        return (
          <Pressable
            key={c}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (on) return;
              Haptics.selectionAsync().catch(() => {});
              onChange(c);
            }}
            style={[styles.chip, on && styles.chipOn]}
          >
            <Text style={[styles.label, on && styles.labelOn]}>{c}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  row: { gap: 8 },
  chip: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.blue, borderColor: colors.blue },
  label: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black },
  labelOn: { color: colors.white },
});
