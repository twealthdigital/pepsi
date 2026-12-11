import { memo } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { Icon } from '../ui/Icon';

type Props = { value: string; onChange: (v: string) => void };

// The browser draws its own focus ring on web inputs. The RN types do not list these keys, so cast.
const noRing = Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0, outlineColor: 'transparent' } as object) : null;

export const SearchBar = memo(function SearchBar({ value, onChange }: Props) {
  return (
    <View style={styles.box}>
      <Icon name="search" size={18} color={colors.slate} strokeWidth={2.1} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Find your fizz"
        placeholderTextColor={colors.slate}
        returnKeyType="search"
        style={[styles.input, noRing]}
      />
      {value.length > 0 && (
        <Pressable accessibilityLabel="Clear search" hitSlop={10} onPress={() => onChange('')}>
          <Icon name="close" size={16} color={colors.slate} strokeWidth={2.2} />
        </Pressable>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  box: {
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 16,
    backgroundColor: colors.ice,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.black, paddingVertical: 0 },
});
