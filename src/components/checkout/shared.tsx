import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { Icon } from '../ui/Icon';

/** Top row of the checkout page: round back button and a title. */
export const StepHeader = memo(function StepHeader({ title, onBack }: { title: string; onBack?: () => void }) {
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
      <View style={s.round} />
    </View>
  );
});

/** Title row of a sheet: optional back, the title, and a close button. */
export const SheetHeader = memo(function SheetHeader({ title, onClose, onBack }: { title: string; onClose: () => void; onBack?: () => void }) {
  return (
    <View style={s.sheetHeader}>
      <View style={s.sheetTitleRow}>
        {onBack && (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={onBack} style={s.round}>
            <Icon name="chevronLeft" size={20} color={colors.black} strokeWidth={2.4} />
          </Pressable>
        )}
        <Text style={s.sheetTitle}>{title}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} onPress={onClose} style={s.round}>
        <Icon name="close" size={18} color={colors.black} strokeWidth={2.4} />
      </Pressable>
    </View>
  );
});

type CtaProps = { label: string; onPress: () => void; disabled?: boolean; loading?: boolean };

/** Full width pill button. Dims while disabled, shows a spinner while loading, and ignores presses in both. */
export const Cta = memo(function Cta({ label, onPress, disabled, loading }: CtaProps) {
  const off = !!disabled || !!loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: !!loading }}
      onPress={() => {
        if (off) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [s.cta, off && s.ctaOff, pressed && !off && s.pressed]}
    >
      {loading ? <ActivityIndicator color={colors.white} /> : <Text style={s.ctaLabel}>{label}</Text>}
    </Pressable>
  );
});

export const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.black, includeFontPadding: false },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sheetTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  sheetTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.black, includeFontPadding: false },
  cta: { height: 58, borderRadius: 29, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  ctaOff: { backgroundColor: '#8FA6DB' },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  ctaLabel: { fontFamily: fonts.bodyStrong, fontSize: 17, color: colors.white },
});
