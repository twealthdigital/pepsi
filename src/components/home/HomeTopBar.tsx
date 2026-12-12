import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';
import { ETA_LABEL } from '../../content/checkout';
import { useLocationStore } from '../../store/locationStore';
import { Logo } from '../ui/Logo';
import { Icon } from '../ui/Icon';

type Props = { bagCount: number; onBag: () => void; onLocation: () => void };

/** Logo and bag on top, delivery address and ETA underneath. Scrolls with the page. */
export const HomeTopBar = memo(function HomeTopBar({ bagCount, onBag, onLocation }: Props) {
  const place = useLocationStore((s) => s.place);
  const pop = useSharedValue(1);
  useEffect(() => {
    if (bagCount > 0) pop.value = withSequence(withSpring(1.3, springs.pop), withSpring(1, springs.soft));
  }, [bagCount, pop]);
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Logo size={46} variant="full" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open bag with ${bagCount} items`}
          hitSlop={6}
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onBag();
          }}
          style={({ pressed }) => [styles.bagBtn, pressed && styles.pressed]}
        >
          <Icon name="bag" size={20} color={colors.black} strokeWidth={2} />
          {bagCount > 0 && (
            <Animated.View style={[styles.badge, badgeStyle]}>
              <Text style={styles.badgeText}>{bagCount > 99 ? '99+' : bagCount}</Text>
            </Animated.View>
          )}
        </Pressable>
      </View>

      <View style={styles.deliverRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Change delivery location" onPress={onLocation} style={styles.deliverCol}>
          <Text style={styles.deliverLabel}>Bringing it to</Text>
          <View style={styles.addressRow}>
            <Icon name="pin" size={16} color={colors.blue} strokeWidth={2.2} />
            <Text style={styles.address} numberOfLines={1}>
              {place.title}
            </Text>
            <Icon name="chevronDown" size={16} color={colors.black} strokeWidth={2.4} />
          </View>
        </Pressable>
        <View style={styles.eta}>
          <Icon name="clock" size={14} color={colors.blue} strokeWidth={2.4} />
          <Text style={styles.etaText}>{ETA_LABEL}</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bagBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ice,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.95 }] },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: fonts.bodyStrong, fontSize: 10, color: colors.white, includeFontPadding: false },
  deliverRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  deliverCol: { flex: 1, gap: 2 },
  deliverLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  address: { flexShrink: 1, fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  eta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.ice,
  },
  etaText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.blue },
});
