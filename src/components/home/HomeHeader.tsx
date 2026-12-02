import { memo, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';
import { Logo } from '../ui/Logo';
import { Icon } from '../ui/Icon';

type Props = {
  name: string;
  bagCount: number;
  scrollY: SharedValue<number>;
  onBag: () => void;
  onAvatar: () => void;
};

export const HEADER_ROW = 56;
const WEB_TOP_FLOOR = 16;

/**
 * Clean flagship top bar: bold Pepsi globe + wordmark on the left,
 * frosted chilled-bag counter + profile ring on the right.
 * Glass backdrop intensifies smoothly as content scrolls underneath.
 */
export const HomeHeader = memo(function HomeHeader({ name, bagCount, scrollY, onBag, onAvatar }: Props) {
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, Platform.OS === 'web' ? WEB_TOP_FLOOR : 0) + 10;
  const first = name.trim().split(/\s+/)[0] || 'Friend';

  const badgePop = useSharedValue(1);
  useEffect(() => {
    if (bagCount > 0) {
      badgePop.value = withSequence(withSpring(1.28, springs.pop), withSpring(1, springs.soft));
    }
  }, [bagCount, badgePop]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgePop.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [12, 88], [0, 1], 'clamp'),
  }));

  return (
    <View style={[styles.wrap, { paddingTop: top }]} pointerEvents="box-none">
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.scrolledGlass, backdropStyle]}>
        <BlurView intensity={Platform.OS === 'android' ? 55 : 40} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.scrolledTint} />
      </Animated.View>

      <View style={styles.row}>
        <View style={styles.brand}>
          <Logo size={34} variant="onDark" />
          <Text style={styles.wordmark}>PEPSI</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open chilled bag with ${bagCount} items`}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onBag();
            }}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
            hitSlop={6}
          >
            <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            <Icon name="bag" size={19} color={colors.white} strokeWidth={2.1} />
            {bagCount > 0 && (
              <Animated.View style={[styles.badge, badgeStyle]}>
                <Text style={styles.badgeText}>{bagCount > 99 ? '99+' : bagCount}</Text>
              </Animated.View>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Your profile"
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onAvatar();
            }}
            style={({ pressed }) => [styles.avatarBtn, pressed && styles.pressed]}
            hitSlop={6}
          >
            <View style={styles.avatarRing}>
              <Text style={styles.initial}>{first.charAt(0).toUpperCase()}</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    paddingBottom: 12,
    paddingHorizontal: 20,
  },
  scrolledGlass: {
    overflow: 'hidden',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.16)',
  },
  scrolledTint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(7, 20, 64, 0.72)',
  },
  row: {
    height: HEADER_ROW,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  },
  wordmark: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: colors.white,
    includeFontPadding: false,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.26)',
  },
  badge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 10,
    color: colors.white,
    includeFontPadding: false,
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    padding: 2,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    backgroundColor: colors.blueDeep,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.white,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.94 }],
  },
});
