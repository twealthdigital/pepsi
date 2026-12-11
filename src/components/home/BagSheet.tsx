import { memo } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { COLD_DRINKS, DELIVERY, formatNaira, type ColdDrink } from '../../content/home';
import { getBagCount, getBagSubtotal, useBagStore } from '../../store/bagStore';
import { Icon } from '../ui/Icon';

type Props = { visible: boolean; onClose: () => void };

const Thumb = memo(function Thumb({ drink }: { drink: ColdDrink }) {
  return (
    <View style={styles.thumb}>
      {drink.image ? (
        <Image source={drink.image} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <Icon name="bag" size={22} color="#9AA6BF" strokeWidth={1.8} />
      )}
    </View>
  );
});

/** Bottom sheet bag: items with photos, delivery details, a clear total and one big button. */
export const BagSheet = memo(function BagSheet({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const items = useBagStore((s) => s.items);
  const lastOrderCode = useBagStore((s) => s.lastOrderCode);
  const addItem = useBagStore((s) => s.addItem);
  const removeItem = useBagStore((s) => s.removeItem);
  const clearBag = useBagStore((s) => s.clearBag);
  const placeOrder = useBagStore((s) => s.placeOrder);

  const activeItems = COLD_DRINKS.filter((d) => (items[d.id] ?? 0) > 0);
  const count = getBagCount(items);
  const subtotal = getBagSubtotal(items);
  const confirmed = !!lastOrderCode;
  const empty = !confirmed && activeItems.length === 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close bag" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{confirmed ? 'Order placed' : 'Your bag'}</Text>
              {!confirmed && count > 0 && (
                <Text style={styles.count}>
                  {count} {count === 1 ? 'item' : 'items'}
                </Text>
              )}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Close bag" hitSlop={8} onPress={onClose} style={styles.closeBtn}>
              <Icon name="close" size={18} color={colors.black} strokeWidth={2.4} />
            </Pressable>
          </View>

          {confirmed ? (
            <View style={styles.center}>
              <View style={styles.bigBadge}>
                <Icon name="check" size={30} color={colors.white} strokeWidth={3} />
              </View>
              <Text style={styles.centerTitle}>Your drinks are on ice</Text>
              <View style={styles.codeChip}>
                <Text style={styles.codeLabel}>ORDER</Text>
                <Text style={styles.code}>{lastOrderCode}</Text>
              </View>
              <Text style={styles.centerBody}>We are getting everything ready. Keep this code handy when it arrives.</Text>
              <Pressable accessibilityRole="button" onPress={onClose} style={[styles.cta, styles.ctaSolo]}>
                <Text style={styles.ctaLabel}>Done</Text>
              </Pressable>
            </View>
          ) : empty ? (
            <View style={styles.center}>
              <View style={styles.emptyCircle}>
                <Icon name="bag" size={30} color={colors.blue} strokeWidth={1.8} />
              </View>
              <Text style={styles.centerTitle}>Your bag is empty</Text>
              <Text style={styles.centerBody}>Add something cold and it will show up here.</Text>
              <Pressable accessibilityRole="button" onPress={onClose} style={[styles.cta, styles.ctaSolo]}>
                <Text style={styles.ctaLabel}>Start picking</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
                {activeItems.map((drink) => {
                  const qty = items[drink.id] ?? 0;
                  return (
                    <View key={drink.id} style={styles.row}>
                      <Thumb drink={drink} />
                      <View style={styles.rowInfo}>
                        <Text style={styles.rowName} numberOfLines={1}>
                          {drink.name}
                        </Text>
                        <Text style={styles.rowSub} numberOfLines={1}>
                          {drink.size} · {drink.temp}
                        </Text>
                        <Text style={styles.rowPrice}>{formatNaira(drink.price * qty)}</Text>
                      </View>
                      <View style={styles.stepper}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove one ${drink.name}`}
                          hitSlop={6}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            removeItem(drink.id);
                          }}
                          style={styles.stepBtn}
                        >
                          <Icon name="minus" size={14} color={colors.black} strokeWidth={2.6} />
                        </Pressable>
                        <Text style={styles.qty}>{qty}</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Add one more ${drink.name}`}
                          hitSlop={6}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            addItem(drink.id);
                          }}
                          style={[styles.stepBtn, styles.stepPlus]}
                        >
                          <Icon name="plus" size={14} color={colors.white} strokeWidth={2.6} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>

              <View style={styles.deliver}>
                <View style={styles.deliverIcon}>
                  <Icon name="pin" size={16} color={colors.blue} strokeWidth={2.2} />
                </View>
                <View style={styles.deliverText}>
                  <Text style={styles.deliverLabel}>Bringing it to</Text>
                  <Text style={styles.deliverAddress} numberOfLines={1}>
                    {DELIVERY.address}
                  </Text>
                </View>
                <View style={styles.eta}>
                  <Icon name="clock" size={13} color={colors.blue} strokeWidth={2.4} />
                  <Text style={styles.etaText}>{DELIVERY.eta}</Text>
                </View>
              </View>

              <View style={styles.summary}>
                <View style={styles.sumRow}>
                  <Text style={styles.sumLabel}>Subtotal</Text>
                  <Text style={styles.sumValue}>{formatNaira(subtotal)}</Text>
                </View>
                <View style={styles.sumRow}>
                  <Text style={styles.sumLabel}>Delivery</Text>
                  <Text style={[styles.sumValue, styles.free]}>Free</Text>
                </View>
                <View style={styles.sumDivider} />
                <View style={styles.sumRow}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>{formatNaira(subtotal)}</Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Place order for ${formatNaira(subtotal)}`}
                onPress={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                  placeOrder();
                }}
                style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
              >
                <Text style={styles.ctaLabel}>Place order</Text>
                <View style={styles.ctaTotal}>
                  <Text style={styles.ctaTotalText}>{formatNaira(subtotal)}</Text>
                </View>
              </Pressable>

              <Pressable accessibilityRole="button" onPress={clearBag} hitSlop={8} style={styles.clear}>
                <Text style={styles.clearText}>Clear bag</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10, 10, 16, 0.55)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    maxHeight: '90%',
    backgroundColor: colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontFamily: fonts.display, fontSize: 26, color: colors.black, includeFontPadding: false },
  count: { fontFamily: fonts.body, fontSize: 13, color: colors.slate, marginTop: 2 },
  closeBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },

  list: { flexGrow: 0 },
  listContent: { gap: 12, paddingBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: colors.ice,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowInfo: { flex: 1, gap: 1 },
  rowName: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  rowSub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  rowPrice: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black, marginTop: 4, fontVariant: ['tabular-nums'] },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.ice, borderRadius: 18, padding: 3 },
  stepBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  stepPlus: { backgroundColor: colors.blue },
  qty: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black, minWidth: 16, textAlign: 'center', fontVariant: ['tabular-nums'] },

  deliver: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 20,
    backgroundColor: colors.ice,
  },
  deliverIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  deliverText: { flex: 1 },
  deliverLabel: { fontFamily: fonts.body, fontSize: 11, color: colors.slate },
  deliverAddress: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black },
  eta: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 28, paddingHorizontal: 10, borderRadius: 14, backgroundColor: colors.white },
  etaText: { fontFamily: fonts.bodyStrong, fontSize: 12, color: colors.blue },

  summary: { marginTop: 16, gap: 8 },
  sumRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sumLabel: { fontFamily: fonts.body, fontSize: 14, color: colors.slate },
  sumValue: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black, fontVariant: ['tabular-nums'] },
  free: { color: colors.blue },
  sumDivider: { height: 1, backgroundColor: colors.line, marginVertical: 2 },
  totalLabel: { fontFamily: fonts.bodyStrong, fontSize: 16, color: colors.black },
  totalValue: { fontFamily: fonts.display, fontSize: 22, color: colors.black, fontVariant: ['tabular-nums'] },

  cta: {
    marginTop: 18,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 26,
    paddingRight: 8,
    shadowColor: colors.blue,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  ctaSolo: { justifyContent: 'center', paddingHorizontal: 32, alignSelf: 'stretch' },
  ctaPressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  ctaLabel: { fontFamily: fonts.bodyStrong, fontSize: 17, color: colors.white },
  ctaTotal: { height: 42, paddingHorizontal: 16, borderRadius: 21, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  ctaTotalText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.blue, fontVariant: ['tabular-nums'] },
  clear: { alignSelf: 'center', marginTop: 14 },
  clearText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.slate },

  center: { alignItems: 'center', paddingVertical: 18, gap: 8 },
  emptyCircle: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  bigBadge: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  centerTitle: { fontFamily: fonts.display, fontSize: 21, color: colors.black, textAlign: 'center' },
  centerBody: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.slate, textAlign: 'center', maxWidth: 300 },
  codeChip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, height: 40, borderRadius: 20, backgroundColor: colors.ice },
  codeLabel: { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1.4, color: colors.slate },
  code: { fontFamily: fonts.bodyStrong, fontSize: 16, color: colors.blue, letterSpacing: 0.6 },
});
