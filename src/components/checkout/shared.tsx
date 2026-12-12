import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { Icon } from '../ui/Icon';

/** Top row of every checkout step: round back button and a title. */
export const StepHeader = memo(function StepHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <View style={s.header}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={onBack} style={s.round}>
          <Icon name="chevronLeft" size={20} color={colors.black} strokeWidth={2.4} />
        </Pressable>
      ) : (
        <View style={s.round} />
      )}
      <Text style={s.headerTitle}>{title}</Text>
      <View style={s.round}>{right}</View>
    </View>
  );
});

type CtaProps = { label: string; onPress: () => void; disabled?: boolean; tone?: 'blue' | 'ice' };

/** Full width pill button used at the foot of each step. */
export const Cta = memo(function Cta({ label, onPress, disabled, tone = 'blue' }: CtaProps) {
  const ice = tone === 'ice';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      onPress={() => {
        if (disabled) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [s.cta, ice && s.ctaIce, disabled && s.ctaOff, pressed && !disabled && s.pressed]}
    >
      <Text style={[s.ctaLabel, ice && { color: colors.blue }]}>{label}</Text>
    </Pressable>
  );
});

export const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.black, includeFontPadding: false },
  cta: { height: 58, borderRadius: 29, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  ctaIce: { backgroundColor: colors.ice },
  ctaOff: { backgroundColor: '#8FA6DB' },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  ctaLabel: { fontFamily: fonts.bodyStrong, fontSize: 17, color: colors.white },
});
