import { memo } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { COLD_DRINKS } from '../../content/home';
import { getBagSubtotal, useBagStore } from '../../store/bagStore';
import { Icon } from '../ui/Icon';
import { PillButton } from '../ui/PillButton';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/** Slide-up Chilled Bag sheet for reviewing cold drops and confirming pickup. */
export const BagSheet = memo(function BagSheet({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const items = useBagStore((s) => s.items);
  const lastOrderCode = useBagStore((s) => s.lastOrderCode);
  const addItem = useBagStore((s) => s.addItem);
  const removeItem = useBagStore((s) => s.removeItem);
  const clearBag = useBagStore((s) => s.clearBag);
  const placeOrder = useBagStore((s) => s.placeOrder);

  const activeItems = COLD_DRINKS.filter((d) => (items[d.id] ?? 0) > 0);
  const subtotal = getBagSubtotal(items);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 12 }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>CHILLED PICKUP</Text>
              <Text style={styles.title}>Your Cold Bag</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close bag"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <Icon name="close" size={18} color={colors.black} strokeWidth={2.4} />
            </Pressable>
          </View>

          {lastOrderCode ? (
            <View style={styles.confirmedBox}>
              <View style={styles.confirmedBadge}>
                <Icon name="check" size={24} color={colors.white} strokeWidth={2.8} />
              </View>
              <Text style={styles.confirmedTitle}>Order {lastOrderCode} Popped</Text>
              <Text style={styles.confirmedBody}>
                Your drinks are chilling at 2°C in the pickup cooler. Flash this code at any Pepsi Drop counter.
              </Text>
              <View style={styles.doneBtnWrap}>
                <PillButton label="Back to drops" color="blue" onPress={onClose} />
              </View>
            </View>
          ) : activeItems.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Nothing chilling yet</Text>
              <Text style={styles.emptyBody}>Tap Grab a Cold Can on the hero banner or + on any flavor to load your bag.</Text>
              <View style={styles.doneBtnWrap}>
                <PillButton label="Browse flavors" color="black" onPress={onClose} />
              </View>
            </View>
          ) : (
            <>
              <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
                {activeItems.map((drink) => {
                  const qty = items[drink.id] ?? 0;
                  return (
                    <View key={drink.id} style={styles.row}>
                      <View style={[styles.dotColor, { backgroundColor: drink.tint }]} />
                      <View style={styles.rowInfo}>
                        <Text style={styles.rowTitle}>{drink.name}</Text>
                        <Text style={styles.rowSub}>
                          {drink.temp} · {drink.size} · ${(drink.price * qty).toFixed(2)}
                        </Text>
                      </View>
                      <View style={styles.stepper}>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            removeItem(drink.id);
                          }}
                          style={styles.stepBtn}
                        >
                          <Icon name="minus" size={14} color={colors.black} strokeWidth={2.4} />
                        </Pressable>
                        <Text style={styles.stepQty}>{qty}</Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            addItem(drink.id);
                          }}
                          style={styles.stepBtn}
                        >
                          <Icon name="plus" size={14} color={colors.black} strokeWidth={2.4} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>

              <View style={styles.footer}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Chilled Subtotal</Text>
                  <Text style={styles.totalValue}>${subtotal.toFixed(2)}</Text>
                </View>

                <View style={styles.actionRow}>
                  <Pressable onPress={clearBag} style={styles.clearBtn}>
                    <Text style={styles.clearText}>Clear</Text>
                  </Pressable>
                  <View style={styles.checkoutWrap}>
                    <PillButton
                      label="Pop Order"
                      color="red"
                      onPress={() => {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                        placeOrder();
                      }}
                    />
                  </View>
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 9, 20, 0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    paddingHorizontal: 22,
    paddingTop: 10,
    maxHeight: '82%',
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: fonts.bodyStrong,
    fontSize: 11,
    letterSpacing: 1.6,
    color: colors.blue,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.black,
    includeFontPadding: false,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.ice,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    maxHeight: 280,
  },
  listContent: {
    gap: 12,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: colors.ice,
  },
  dotColor: {
    width: 14,
    height: 36,
    borderRadius: 7,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.black,
  },
  rowSub: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: '#4B5563',
    fontVariant: ['tabular-nums'],
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 4,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.ice,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepQty: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
    color: colors.black,
    minWidth: 16,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 14,
    gap: 14,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fonts.bodyStrong,
    fontSize: 15,
    color: '#4B5563',
  },
  totalValue: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.black,
    fontVariant: ['tabular-nums'],
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clearBtn: {
    height: 56,
    paddingHorizontal: 18,
    borderRadius: 28,
    backgroundColor: colors.ice,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
    color: colors.black,
  },
  checkoutWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
  emptyBox: {
    paddingVertical: 24,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.black,
  },
  emptyBody: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: '#4B5563',
  },
  confirmedBox: {
    paddingVertical: 20,
    alignItems: 'flex-start',
    gap: 10,
  },
  confirmedBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmedTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.black,
  },
  confirmedBody: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  doneBtnWrap: {
    marginTop: 8,
  },
});
