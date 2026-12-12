import { memo, useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { easings } from '../../theme/motion';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { useLocationStore } from '../../store/locationStore';
import { useOrderStore } from '../../store/orderStore';
import { Icon, type IconName } from '../ui/Icon';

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

type RowProps = { icon: IconName; title: string; sub?: string; onPress: () => void };

const Row = memo(function Row({ icon, title, sub, onPress }: RowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.rowIcon}>
        <Icon name={icon} size={18} color={colors.blue} strokeWidth={2} />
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
  const { width } = useWindowDimensions();
  const panelW = Math.min(Math.round(width * SHARE), MAX_W);

  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const setStage = useAppStore((s) => s.setStage);
  const place = useLocationStore((s) => s.place);
  const orderCount = useOrderStore((s) => s.orders.length);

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
        <View style={[styles.panel, { paddingTop: Math.max(insets.top, 16) + 12, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <View style={styles.profile}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(name)}</Text>
            </View>
            <View style={styles.profileText}>
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
              {!!user?.email && (
                <Text style={styles.email} numberOfLines={1}>
                  {user.email}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statValue}>{orderCount}</Text>
            <Text style={styles.statLabel}>{orderCount === 1 ? 'order placed' : 'orders placed'}</Text>
          </View>

          <View style={styles.menu}>
            <Row icon="receipt" title="My orders" sub="Track and revisit" onPress={then(onOrders)} />
            <Row icon="pin" title="Delivery address" sub={place.title} onPress={then(onLocation)} />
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
            style={({ pressed }) => [styles.signOut, pressed && styles.rowPressed]}
          >
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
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
  panel: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopRightRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 20,
    shadowColor: colors.black,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 6, height: 0 },
    elevation: 16,
  },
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
  profile: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.display, fontSize: 20, color: colors.white, includeFontPadding: false },
  profileText: { flex: 1 },
  name: { fontFamily: fonts.display, fontSize: 19, color: colors.black, includeFontPadding: false },
  email: { fontFamily: fonts.body, fontSize: 12, color: colors.slate, marginTop: 3 },
  stat: { marginTop: 22, padding: 16, borderRadius: 22, backgroundColor: colors.ice },
  statValue: { fontFamily: fonts.display, fontSize: 30, color: colors.blue, includeFontPadding: false },
  statLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.slate, marginTop: 2 },
  menu: { marginTop: 14, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 6, borderRadius: 16 },
  rowPressed: { backgroundColor: colors.ice },
  rowIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  rowTitle: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  rowSub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate, marginTop: 1 },
  spacer: { flex: 1, minHeight: 16 },
  signOut: { height: 50, borderRadius: 25, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  signOutText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.red },
});
