import { memo, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, interpolate, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSafeTop } from '../../hooks/useSafeTop';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { ETA_LABEL } from '../../content/checkout';
import { formatNaira, type ColdDrink } from '../../content/home';
import { Icon } from '../ui/Icon';
import { MediaPlaceholder } from './MediaPlaceholder';

type Props = {
  drink: ColdDrink | null;
  bagCount: number;
  onClose: () => void;
  onBag: () => void;
  /** Adds `qty` of the drink to the bag. */
  onAdd: (id: string, qty: number) => void;
};

const MAX_QTY = 20;
const SHEET_LIFT = 30;
const BTN_WIDE = 156;
const BTN_ROUND = 50;
/** Time the spinner shows before the drink lands in the bag, then how long the tick stays. */
const LOAD_MS = 900;
const TICK_MS = 800;

type Phase = 'idle' | 'loading' | 'done';
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_IN = Easing.bezier(0.5, 0, 0.75, 0);

/** Full screen product page. The photo runs under the status bar to the very top, the details sit on a white sheet below it. */
export const ProductDetail = memo(function ProductDetail({ drink, bagCount, onClose, onBag, onAdd }: Props) {
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const safeTop = useSafeTop();
  const [qty, setQty] = useState(1);
  const [phase, setPhase] = useState<Phase>('idle');

  // The page slides in from the right and slides back out, so it stays mounted until the exit finishes.
  const [shown, setShown] = useState<ColdDrink | null>(null);
  const [mounted, setMounted] = useState(false);
  const progress = useSharedValue(0);
  const btnW = useSharedValue(BTN_WIDE);
  // 0 idle, 1 loading, 2 done. Colour and content blend between these so nothing snaps.
  const ph = useSharedValue(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    if (drink) {
      clearTimers();
      setShown(drink);
      setQty(1);
      setPhase('idle');
      btnW.value = BTN_WIDE;
      ph.value = 0;
      setMounted(true);
      progress.value = withTiming(1, { duration: 420, easing: EASE_OUT });
    } else {
      clearTimers();
      progress.value = withTiming(0, { duration: 320, easing: EASE_IN }, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drink]);

  useEffect(() => clearTimers, []);

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - progress.value) * width }] }));
  const btnStyle = useAnimatedStyle(() => ({
    width: btnW.value,
    backgroundColor: interpolateColor(ph.value, [0, 1, 2], [colors.black, colors.black, colors.white]),
  }));
  const idleStyle = useAnimatedStyle(() => ({ opacity: interpolate(ph.value, [0, 0.6], [1, 0], 'clamp') }));
  const loadStyle = useAnimatedStyle(() => ({ opacity: interpolate(ph.value, [0.4, 1, 1.4], [0, 1, 0], 'clamp') }));
  const doneStyle = useAnimatedStyle(() => ({
    opacity: interpolate(ph.value, [1.4, 2], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(ph.value, [1.4, 2], [0.6, 1], 'clamp') }],
  }));

  if (!mounted || !shown) return null;
  const item = shown;

  const heroH = Math.round(height * 0.5);
  const total = item.price * qty;

  const addToBag = () => {
    if (phase !== 'idle') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPhase('loading');
    btnW.value = withTiming(BTN_ROUND, { duration: 320, easing: EASE_OUT });
    ph.value = withTiming(1, { duration: 260, easing: EASE_OUT });
    timers.current.push(
      setTimeout(() => {
        onAdd(item.id, qty);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setPhase('done');
        ph.value = withTiming(2, { duration: 320, easing: EASE_OUT });
        timers.current.push(
          setTimeout(() => {
            setPhase('idle');
            setQty(1);
            btnW.value = withTiming(BTN_WIDE, { duration: 380, easing: EASE_OUT });
            ph.value = withTiming(0, { duration: 320, easing: EASE_OUT });
          }, TICK_MS),
        );
      }, LOAD_MS),
    );
  };

  const change = (next: number) => {
    Haptics.selectionAsync().catch(() => {});
    setQty(Math.min(MAX_QTY, Math.max(1, next)));
  };

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View style={[styles.root, slide]}>
        <View style={[styles.hero, { height: heroH + SHEET_LIFT, backgroundColor: item.tint }]}>
          {item.image ? (
            <Image source={item.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} />
          ) : (
            <MediaPlaceholder tone="dark" label="Photo soon" />
          )}

          <View style={[styles.topRow, { top: safeTop }]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onClose} style={styles.roundBtn}>
              <Icon name="chevronLeft" size={20} color={colors.black} strokeWidth={2.6} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Open bag" onPress={onBag} style={styles.roundBtn}>
              <Icon name="bag" size={19} color={colors.black} strokeWidth={2.4} />
              {bagCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{bagCount > 9 ? '9+' : bagCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <View style={[styles.sheet, { marginTop: -SHEET_LIFT }]}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <View style={styles.titleRow}>
              <View style={styles.titleCol}>
                <Text style={styles.name} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.sub}>
                  {item.category} · {item.size} · {item.temp}
                </Text>
              </View>
              <View style={styles.eta}>
                <Icon name="clock" size={13} color={colors.red} strokeWidth={2.4} />
                <Text style={styles.etaText}>{ETA_LABEL}</Text>
              </View>
            </View>

            <Text style={styles.label}>Size</Text>
            <View style={styles.sizeRow}>
              <View style={styles.sizeChip}>
                <Text style={styles.sizeText}>{item.size}</Text>
              </View>
            </View>

            <View style={styles.qtyRow}>
              <Text style={styles.label}>Quantity</Text>
              <View style={styles.stepper}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="One less"
                  hitSlop={6}
                  onPress={() => change(qty - 1)}
                  style={styles.stepBtn}
                >
                  <Icon name="minus" size={16} color={colors.black} strokeWidth={2.6} />
                </Pressable>
                <Text style={styles.qty}>{qty}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="One more"
                  hitSlop={6}
                  onPress={() => change(qty + 1)}
                  style={[styles.stepBtn, styles.stepPlus]}
                >
                  <Icon name="plus" size={16} color={colors.white} strokeWidth={2.6} />
                </Pressable>
              </View>
            </View>

            <Text style={styles.about}>
              Crisp, refreshing and chilled to order. {item.size} of {item.name}, delivered to your door in {ETA_LABEL}.
            </Text>
          </ScrollView>

          <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
            <View>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.total}>{formatNaira(total)}</Text>
            </View>
            <Animated.View style={[styles.addWrap, btnStyle]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Add ${qty} ${item.name} to bag`}
                accessibilityState={{ busy: phase === 'loading' }}
                onPress={addToBag}
                style={styles.addBtn}
              >
                <Animated.View pointerEvents="none" style={[styles.layer, idleStyle]}>
                  <Icon name="bag" size={18} color={colors.white} strokeWidth={2.4} />
                  <Text style={styles.addText} numberOfLines={1}>
                    Add to bag
                  </Text>
                </Animated.View>
                <Animated.View pointerEvents="none" style={[styles.layer, loadStyle]}>
                  <ActivityIndicator size="small" color={colors.white} />
                </Animated.View>
                <Animated.View pointerEvents="none" style={[styles.layer, doneStyle]}>
                  <Icon name="check" size={24} color={colors.black} strokeWidth={3} />
                </Animated.View>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  hero: { width: '100%', overflow: 'hidden' },
  topRow: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: fonts.bodyStrong, fontSize: 10, color: colors.white },
  sheet: { flex: 1, backgroundColor: colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, overflow: 'hidden' },
  body: { paddingHorizontal: 22, paddingTop: 24, paddingBottom: 24, gap: 18 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  titleCol: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.display, fontSize: 28, color: colors.black },
  sub: { fontFamily: fonts.body, fontSize: 13, color: colors.slate },
  eta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 30,
    paddingHorizontal: 11,
    borderRadius: 15,
    backgroundColor: '#FDECED',
  },
  etaText: { fontFamily: fonts.bodyStrong, fontSize: 12, color: colors.red },
  label: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.slate },
  sizeRow: { flexDirection: 'row', gap: 10, marginTop: -8 },
  sizeChip: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.white },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.ice,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPlus: { backgroundColor: colors.red },
  qty: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.black,
    minWidth: 28,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  about: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.slate },
  bar: {
    backgroundColor: colors.red,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.white },
  total: { fontFamily: fonts.display, fontSize: 24, color: colors.white, fontVariant: ['tabular-nums'] },
  addWrap: { height: 50, borderRadius: 25, overflow: 'hidden' },
  addBtn: { flex: 1 },
  layer: { ...StyleSheet.absoluteFill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  addText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.white },
});
