import { memo, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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

/** Full screen product page. The photo runs under the status bar to the very top, the details sit on a white sheet below it. */
export const ProductDetail = memo(function ProductDetail({ drink, bagCount, onClose, onBag, onAdd }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const safeTop = useSafeTop();
  const [qty, setQty] = useState(1);

  // Every product opens at one.
  useEffect(() => {
    if (drink) setQty(1);
  }, [drink]);

  if (!drink) return null;

  const heroH = Math.round(height * 0.5);
  const total = drink.price * qty;

  const change = (next: number) => {
    Haptics.selectionAsync().catch(() => {});
    setQty(Math.min(MAX_QTY, Math.max(1, next)));
  };

  return (
    <Modal visible animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={[styles.hero, { height: heroH + SHEET_LIFT, backgroundColor: drink.tint }]}>
          {drink.image ? (
            <Image source={drink.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} />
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
                  {drink.name}
                </Text>
                <Text style={styles.sub}>
                  {drink.category} · {drink.size} · {drink.temp}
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
                <Text style={styles.sizeText}>{drink.size}</Text>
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
              Crisp, refreshing and chilled to order. {drink.size} of {drink.name}, delivered to your door in {ETA_LABEL}.
            </Text>
          </ScrollView>

          <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
            <View>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.total}>{formatNaira(total)}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${qty} ${drink.name} to bag`}
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                onAdd(drink.id, qty);
                onClose();
              }}
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
            >
              <Icon name="bag" size={18} color={colors.red} strokeWidth={2.4} />
              <Text style={styles.addText}>Add to bag</Text>
            </Pressable>
          </View>
        </View>
      </View>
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
  addBtn: {
    height: 50,
    paddingHorizontal: 22,
    borderRadius: 25,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.red },
  pressed: { opacity: 0.88, transform: [{ scale: 0.97 }] },
});
