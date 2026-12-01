import { forwardRef, memo, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

export type InputHandle = ComponentRef<typeof TextInput>;

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  /** Adds a SHOW / HIDE toggle for passwords. */
  secureToggle?: boolean;
};

/** Rounded input with a label, focus ring and inline error. */
export const Field = memo(
  forwardRef<InputHandle, Props>(function Field({ label, error, secureToggle, secureTextEntry, ...rest }, ref) {
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(true);
    const isSecret = !!secureToggle || !!secureTextEntry;

    const border = error ? colors.red : focused ? colors.black : 'transparent';

    return (
      <View style={styles.wrap}>
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.box, { borderColor: border }]}>
          <TextInput
            ref={ref}
            {...rest}
            secureTextEntry={isSecret ? hidden : false}
            placeholderTextColor="#8A94AD"
            selectionColor={colors.black}
            onFocus={(e) => {
              setFocused(true);
              rest.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              rest.onBlur?.(e);
            }}
            style={styles.input}
          />
          {secureToggle && (
            <Pressable
              hitSlop={10}
              onPress={() => setHidden((h) => !h)}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            >
              <Text style={styles.toggle}>{hidden ? 'SHOW' : 'HIDE'}</Text>
            </Pressable>
          )}
        </View>
        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }),
);

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 1.4, color: colors.black },
  box: {
    height: 54,
    borderRadius: 18,
    borderWidth: 2,
    backgroundColor: colors.ice,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: { flex: 1, height: '100%', fontFamily: fonts.body, fontSize: 16, color: colors.black, padding: 0 },
  toggle: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 1.4, color: colors.black },
  error: { fontFamily: fonts.body, fontSize: 12, color: colors.red },
});
