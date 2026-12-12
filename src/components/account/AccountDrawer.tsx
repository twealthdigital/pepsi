import { memo, useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSafeTop } from '../../hooks/useSafeTop';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { easings } from '../../theme/motion';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { useLocationStore } from '../../store/locationStore';
import { useOrderStore } from '../../store/orderStore';
import { getBagCount, useBagStore } from '../../store/bagStore';
import { Icon, type IconName } from '../ui/Icon';
import { Logo } from '../ui/Logo';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrders: () => void;
  onLocation: () => void;
};

const SHARE = 0.7;
const MAX_W = 440;
const HANDLE = 40;
const OPEN_MS = 380;
const CLOSE_MS = 320;

function initials(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
  return letters || 'P';
}

type RowProps = { icon: IconName; iconColor?: string; title: string; sub?: string; last?: boolean; onPress: () => void };

const Row = memo(function Row({ icon, iconColor = colors.blue, title, sub, last, onPress }: RowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.rowPressed]}>
      <View style={styles.rowIcon}>
        <Icon name={icon} size={18} color={iconColor} strokeWidth={2.2} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {!!sub && (
          <Text style={styles.rowSub} numberOfLines={1}>
            {sub}
          </Text>
        )}
      </View>
      <Icon name="chevronRight" size={16} color={colors.slate} strokeWidth={2.2} />
    </Pressable>
  );
});

/**
 * Account side panel. It sits on the left edge with a round arrow straddling its right edge, half on the panel and
 * half outside it. Closed, the panel is off screen and only the outer half of the arrow peeks in at the screen edge.
 * The arrow slides it out and back, and so does a tap on the dimmed page. It covers 70% of the screen (capped on
 * wide screens) and is drawn above the tab bar.
 */
export const AccountDrawer = memo(function AccountDrawer({ open, onOpenChange, onOrders, onLocation }: Props) {
  const insets = useSafeAreaInsets();
  const safeTop = useSafeTop();
  const { width } = useWindowDimensions();
  const panelW = Math.min(Math.round(width * SHARE), MAX_W);

  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const setStage = useAppStore((s) => s.setStage);
  const place = useLocationStore((s) => s.place);
  const orderCount = useOrderStore((s) => s.orders.length);
  const bagCount = useBagStore((s) => getBagCount(s.items));

  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(open ? 1 : 0, { duration: open ? OPEN_MS : CLOSE_MS, easing: open ? easings.swell : easings.wipe });
  }, [open, p]);

  // Android back closes the panel first.
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onOpenChange(false);
      return true;
    });
    return () => sub.remove();
  }, [open, onOpenChange]);

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -(1 - p.value) * panelW }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: p.value }));
  const arrowStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${p.value * 180}deg` }] }));

  const name = user?.name ?? 'Guest';
  const firstName = name.split(/\s+/)[0] || 'Guest';
  const toggle = () => {
    Haptics.selectionAsync().catch(() => {});
    onOpenChange(!open);
  };
  const then = (fn: () => void) => () => {
    onOpenChange(false);
    fn();
  };

  return (
    <View pointerEvents="box-none" style={styles.root}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]} />
      <Pressable
        accessibilityLabel="Close account panel"
        pointerEvents={open ? 'auto' : 'none'}
        style={StyleSheet.absoluteFill}
        onPress={() => onOpenChange(false)}
      />

      <Animated.View pointerEvents="box-none" style={[styles.panelWrap, { width: panelW }, panelStyle]}>
        <View style={styles.panel}>
          <View style={styles.clip}>
            {/* Faint Pepsi globe sits behind the lower half so the panel never feels empty. */}
            <View pointerEvents="none" style={[styles.watermark, { bottom: Math.max(insets.bottom, 16) + 40, width: panelW * 0.9, height: panelW * 0.9 }]}>
              <Logo size={panelW * 0.9} variant="mono" color={colors.ice} />
            </View>

            <View style={[styles.hero, { paddingTop: safeTop + 8 }]}>
              <View pointerEvents="none" style={styles.fizzBig} />
              <View pointerEvents="none" style={styles.fizzMid} />
              <View pointerEvents="none" style={styles.fizzDot} />
              <View style={styles.avatarRing}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials(name)}</Text>
                </View>
              </View>
              <Text style={styles.greet}>Welcome back</Text>
              <Text style={styles.name} numberOfLines={1}>
                {firstName}
              </Text>
              {!!user?.email && (
                <View style={styles.emailPill}>
                  <Text style={styles.email} numberOfLines={1}>
                    {user.email}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.body}>
              <View style={styles.stats}>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{orderCount}</Text>
                  <Text style={styles.statLabel}>{orderCount === 1 ? 'Order placed' : 'Orders placed'}</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{bagCount}</Text>
                  <Text style={styles.statLabel}>{bagCount === 1 ? 'Item in bag' : 'Items in bag'}</Text>
                </View>
              </View>

              <Text style={styles.section}>YOUR ACCOUNT</Text>
              <View style={styles.menu}>
                <Row icon="receipt" title="My orders" sub="Track and revisit" onPress={then(onOrders)} />
                <Row icon="pin" iconColor={colors.red} title="Delivery address" sub={place.title} last onPress={then(onLocation)} />
              </View>

              <View style={styles.spacer} />

              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  onOpenChange(false);
                  signOut();
                  setStage('auth');
                }}
                style={({ pressed }) => [styles.signOut, pressed && styles.signOutPressed]}
              >
                <Icon name="logout" size={18} color={colors.red} strokeWidth={2.4} />
                <Text style={styles.signOutText}>Sign out</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={open ? 'Close account panel' : 'Open account panel'}
          hitSlop={10}
          onPress={toggle}
          style={styles.handle}
        >
          <Animated.View style={arrowStyle}>
            <Icon name="chevronRight" size={20} color={colors.blue} strokeWidth={2.8} />
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  // Above the tab bar, which is rendered before this.
  root: { ...StyleSheet.absoluteFill, zIndex: 40 },
  backdrop: { backgroundColor: 'rgba(10, 10, 16, 0.5)' },
  panelWrap: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  // Holds the shadow. The clip view inside rounds the corners without cutting the shadow off.
  panel: {
    flex: 1,
    borderTopRightRadius: 32,
    borderBottomRightRadius: 32,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 6, height: 0 },
    elevation: 16,
  },
  clip: { flex: 1, overflow: 'hidden', borderTopRightRadius: 32, borderBottomRightRadius: 32 },
  watermark: { position: 'absolute', right: -60 },
  // Centered on the panel's right edge: half on the panel, half outside it.
  handle: {
    position: 'absolute',
    right: -HANDLE / 2,
    top: '50%',
    marginTop: -HANDLE / 2,
    width: HANDLE,
    height: HANDLE,
    borderRadius: HANDLE / 2,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 18,
  },
  hero: {
    backgroundColor: colors.blue,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },
  fizzBig: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: colors.blueDeep, right: -44, top: -36 },
  fizzMid: { position: 'absolute', width: 54, height: 54, borderRadius: 27, backgroundColor: colors.blueDeep, right: 52, bottom: 18 },
  fizzDot: { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: colors.red, right: 30, top: 108 },
  avatarRing: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 66, height: 66, borderRadius: 33, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.display, fontSize: 24, color: colors.white, includeFontPadding: false },
  greet: { fontFamily: fonts.bodyStrong, fontSize: 12, letterSpacing: 1.5, color: colors.ice, marginTop: 16, textTransform: 'uppercase' },
  name: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: colors.white, marginTop: 2, includeFontPadding: false },
  emailPill: { alignSelf: 'flex-start', maxWidth: '100%', marginTop: 10, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: colors.blueDeep },
  email: { fontFamily: fonts.body, fontSize: 12, color: colors.ice },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 20 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, paddingVertical: 14, paddingHorizontal: 14, borderRadius: 20, backgroundColor: colors.ice },
  statValue: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: colors.blue, includeFontPadding: false },
  statLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.slate, marginTop: 2 },
  section: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 1.5, color: colors.slate, marginTop: 22, marginBottom: 8, marginLeft: 4 },
  menu: { borderRadius: 22, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  rowPressed: { backgroundColor: colors.ice },
  rowIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  rowTitle: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  rowSub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate, marginTop: 1 },
  spacer: { flex: 1, minHeight: 16 },
  signOut: { height: 52, borderRadius: 26, backgroundColor: '#FDECED', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  signOutPressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  signOutText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.red },
});
