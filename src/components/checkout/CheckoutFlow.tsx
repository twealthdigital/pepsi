import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSafeTop } from '../../hooks/useSafeTop';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { COLD_DRINKS, formatNaira } from '../../content/home';
import { ETA_LABEL, PAY_METHODS, deliveryFee, type PayMethod } from '../../content/checkout';
import { getBagCount, getBagSubtotal, useBagStore } from '../../store/bagStore';
import { useLocationStore } from '../../store/locationStore';
import { useOrderStore, type Order } from '../../store/orderStore';
import { Icon } from '../ui/Icon';
import { MapArt } from './MapArt';
import { LocationPicker } from './LocationPicker';
import { CardStep, OtpStep } from './PaymentSteps';
import { TransferSheet, UssdSheet } from './InfoSheets';
import { OrderMark } from './OrderMark';
import { RaiseSheet } from '../ui/RaiseSheet';
import { Cta, StepHeader, s as shared } from './shared';

type Step = 'review' | 'done';
type SheetKind = 'location' | 'card' | 'otp' | 'transfer' | 'ussd';

/** How long the ring spins before the check shows. */
const MARK_MS = 1700;
/** Lets the payment sheet finish dropping before the confirmation page takes over. */
const SHEET_CLOSE_MS = 340;

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Called with the order id when the person taps Track my order. */
  onTrack: (orderId: string) => void;
};

const MAX_W = 560;

/**
 * Checkout: confirm where it goes, pick how to pay, pay, and the order is recorded in Orders.
 * Review, then one of card + code, transfer, USSD or cash, then the confirmation.
 */
export const CheckoutFlow = memo(function CheckoutFlow({ visible, onClose, onTrack }: Props) {
  const insets = useSafeAreaInsets();
  const safeTop = useSafeTop();
  const items = useBagStore((s) => s.items);
  const clearBag = useBagStore((s) => s.clearBag);
  const place = useLocationStore((s) => s.place);
  const landmark = useLocationStore((s) => s.landmark);
  const addOrder = useOrderStore((s) => s.addOrder);

  const [step, setStep] = useState<Step>('review');
  const [method, setMethod] = useState<PayMethod>('card');
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [placed, setPlaced] = useState<Order | null>(null);
  const [markReady, setMarkReady] = useState(false);
  // Keeps showing the last sheet's content while the sheet drops away.
  const lastSheet = useRef<SheetKind>('card');
  if (sheet) lastSheet.current = sheet;
  const sheetContent = sheet ?? lastSheet.current;

  // Every time checkout opens it starts fresh on the review step.
  useEffect(() => {
    if (visible) {
      setStep('review');
      setSheet(null);
      setPlaced(null);
      setMarkReady(false);
    }
  }, [visible]);

  // The ring spins first, then the check pops in and the buttons come alive.
  useEffect(() => {
    if (step !== 'done') return;
    setMarkReady(false);
    const t = setTimeout(() => {
      setMarkReady(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, MARK_MS);
    return () => clearTimeout(t);
  }, [step]);

  const lines = useMemo(
    () => COLD_DRINKS.filter((d) => (items[d.id] ?? 0) > 0).map((drink) => ({ drink, qty: items[drink.id] ?? 0 })),
    [items],
  );
  const count = getBagCount(items);
  const subtotal = getBagSubtotal(items);
  const fee = deliveryFee(subtotal);
  const total = subtotal + fee;

  // The bag empties the moment the order is placed. The confirmation reads from the saved order instead.
  const shownTotal = placed?.total ?? total;

  const finish = (paid: boolean) => {
    if (lines.length === 0) return;
    const order = addOrder({
      lines: lines.map(({ drink, qty }) => ({ id: drink.id, name: drink.name, size: drink.size, price: drink.price, qty })),
      subtotal,
      fee,
      total,
      address: { title: place.title, area: place.area, landmark },
      method,
      paid,
    });
    clearBag();
    setPlaced(order);
    setStep('done');
  };

  const closeSheet = () => setSheet(null);

  const pay = () => {
    if (method === 'cash') finish(false);
    else setSheet(method);
  };

  /** Drops the payment sheet, then records the order and shows the confirmation. */
  const completeFrom = (paid: boolean) => {
    setSheet(null);
    setTimeout(() => finish(paid), SHEET_CLOSE_MS);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={sheet ? closeSheet : onClose}>
      <View style={[styles.root, { paddingTop: safeTop, paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.col}>
          {step === 'review' && (
            <View style={styles.flex}>
                <StepHeader title="Checkout" onBack={onClose} />
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                  <Text style={styles.section}>Delivery address</Text>
                  <View style={styles.addressCard}>
                    <View style={styles.mapThumb}>
                      <MapArt seed={place.id} width={MAX_W} height={120} />
                    </View>
                    <View style={styles.addressBody}>
                      <View style={styles.flex}>
                        <Text style={styles.addressTitle} numberOfLines={1}>
                          {landmark ? `${place.title.split(',')[0]} · ${landmark}` : place.title}
                        </Text>
                        <Text style={styles.sub} numberOfLines={1}>
                          {place.area}
                        </Text>
                        <View style={styles.etaRow}>
                          <Icon name="clock" size={12} color={colors.blue} strokeWidth={2.4} />
                          <Text style={styles.eta}>Arrives in {ETA_LABEL}</Text>
                        </View>
                      </View>
                      <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setSheet('location')}>
                        <Text style={styles.change}>Change</Text>
                      </Pressable>
                    </View>
                  </View>

                  <Text style={styles.section}>Payment method</Text>
                  <View style={styles.methods}>
                    {PAY_METHODS.map((m) => {
                      const on = m.key === method;
                      return (
                        <Pressable
                          key={m.key}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: on }}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            setMethod(m.key);
                          }}
                          style={[styles.method, on && styles.methodOn]}
                        >
                          <View style={[styles.methodIcon, on && styles.methodIconOn]}>
                            <Icon name={m.icon} size={18} color={on ? colors.white : colors.blue} strokeWidth={2} />
                          </View>
                          <View style={styles.flex}>
                            <Text style={styles.methodTitle}>{m.title}</Text>
                            <Text style={styles.sub}>{m.sub}</Text>
                          </View>
                          <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.summary}>
                    <Row label={`Items (${count})`} value={formatNaira(subtotal)} />
                    <Row label="Delivery" value={fee === 0 ? 'Free' : formatNaira(fee)} blue={fee === 0} />
                  </View>
                </ScrollView>

                <View style={styles.totalBar}>
                  <View>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>{formatNaira(total)}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={method === 'cash' ? 'Place order' : `Pay ${formatNaira(total)}`}
                    onPress={pay}
                    style={({ pressed }) => [styles.payBtn, pressed && shared.pressed]}
                  >
                    <Text style={styles.payLabel}>{method === 'cash' ? 'Place order' : `Pay ${formatNaira(total)}`}</Text>
                  </Pressable>
                </View>
              </View>
            )}

          {step === 'done' && placed && (
            <Animated.View entering={FadeIn.duration(240)} style={styles.flex}>
              <View style={styles.doneBody}>
                <OrderMark ready={markReady} />
                <Text style={styles.doneTitle}>{markReady ? 'Order placed' : 'Placing your order'}</Text>
                {markReady ? (
                  <Animated.View entering={FadeIn.duration(260)} style={styles.doneDetails}>
                    <Text style={styles.doneSub}>
                      {placed.method === 'cash'
                        ? `Have ${formatNaira(placed.total)} ready for the rider.`
                        : placed.paid
                          ? 'Payment received. Your Pepsi is on its way.'
                          : 'We are confirming your payment. Your Pepsi is next.'}
                    </Text>
                    <View style={styles.doneChip}>
                      <Icon name="clock" size={14} color={colors.blue} strokeWidth={2.4} />
                      <Text style={styles.doneChipText}>Arrives in {ETA_LABEL} · #{placed.code}</Text>
                    </View>
                  </Animated.View>
                ) : (
                  <View style={styles.doneDetails} />
                )}
              </View>
              <Cta label="Track my order" disabled={!markReady} onPress={() => onTrack(placed.id)} />
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !markReady }}
                disabled={!markReady}
                onPress={onClose}
                hitSlop={8}
                style={[styles.keep, !markReady && styles.keepOff]}
              >
                <Text style={styles.keepText}>Keep shopping</Text>
              </Pressable>
            </Animated.View>
          )}
        </View>

        <RaiseSheet visible={sheet !== null} onClose={closeSheet}>
          <Animated.View key={sheetContent} entering={FadeIn.duration(220)}>
            {sheetContent === 'location' && <LocationPicker onClose={closeSheet} onConfirm={closeSheet} />}
            {sheetContent === 'card' && <CardStep total={total} onClose={closeSheet} onSubmit={() => setSheet('otp')} />}
            {sheetContent === 'otp' && <OtpStep total={total} onBack={() => setSheet('card')} onClose={closeSheet} onVerified={() => completeFrom(true)} />}
            {sheetContent === 'transfer' && <TransferSheet total={total} onClose={closeSheet} onPaid={() => completeFrom(false)} />}
            {sheetContent === 'ussd' && <UssdSheet total={total} onClose={closeSheet} onPaid={() => completeFrom(false)} />}
          </Animated.View>
        </RaiseSheet>
      </View>
    </Modal>
  );
});

function Row({ label, value, blue }: { label: string; value: string; blue?: boolean }) {
  return (
    <View style={styles.sumRow}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={[styles.sumValue, blue && { color: colors.blue }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white, alignItems: 'center' },
  col: { flex: 1, width: '100%', maxWidth: MAX_W, paddingHorizontal: 20 },
  flex: { flex: 1 },
  scroll: { gap: 12, paddingBottom: 16 },
  section: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.slate, marginTop: 6 },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate, marginTop: 1 },

  addressCard: { borderRadius: 24, backgroundColor: colors.ice, overflow: 'hidden' },
  mapThumb: { height: 120, overflow: 'hidden', alignItems: 'center' },
  addressBody: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  addressTitle: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  etaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  eta: { fontFamily: fonts.bodyStrong, fontSize: 12, color: colors.blue },
  change: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.blue },

  methods: { gap: 10 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white },
  methodOn: { borderColor: colors.blue, backgroundColor: colors.ice },
  methodIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  methodIconOn: { backgroundColor: colors.blue },
  methodTitle: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.blue },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.blue },

  summary: { gap: 8, marginTop: 6 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumLabel: { fontFamily: fonts.body, fontSize: 14, color: colors.slate },
  sumValue: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black, fontVariant: ['tabular-nums'] },

  totalBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.blue, borderRadius: 32, paddingLeft: 24, paddingRight: 8, height: 72 },
  totalLabel: { fontFamily: fonts.body, fontSize: 12, color: '#C9D8F7' },
  totalValue: { fontFamily: fonts.display, fontSize: 22, color: colors.white, fontVariant: ['tabular-nums'], includeFontPadding: false },
  payBtn: { height: 56, paddingHorizontal: 28, borderRadius: 28, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  payLabel: { fontFamily: fonts.bodyStrong, fontSize: 16, color: colors.blue },


  doneBody: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  doneDetails: { alignItems: 'center', gap: 14, minHeight: 96 },
  doneTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.black, includeFontPadding: false },
  doneSub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.slate, textAlign: 'center', maxWidth: 300 },
  doneChip: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 42, paddingHorizontal: 16, borderRadius: 21, backgroundColor: colors.ice },
  doneChipText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black },
  keep: { alignSelf: 'center', paddingVertical: 14 },
  keepOff: { opacity: 0.35 },
  keepText: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.slate },

});
