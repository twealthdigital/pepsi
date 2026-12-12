import { memo, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { COLD_DRINKS, formatNaira } from '../../content/home';
import {
  BANKS,
  ETA_LABEL,
  PAY_METHODS,
  TRANSFER_ACCOUNT,
  deliveryFee,
  type PayMethod,
} from '../../content/checkout';
import { getBagCount, getBagSubtotal, useBagStore } from '../../store/bagStore';
import { useLocationStore } from '../../store/locationStore';
import { useOrderStore, type Order } from '../../store/orderStore';
import { Icon } from '../ui/Icon';
import { MapArt } from './MapArt';
import { LocationPicker } from './LocationPicker';
import { CardStep, OtpStep } from './PaymentSteps';
import { Cta, StepHeader, s as shared } from './shared';

type Step = 'review' | 'card' | 'otp' | 'transfer' | 'ussd' | 'done';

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
  const items = useBagStore((s) => s.items);
  const clearBag = useBagStore((s) => s.clearBag);
  const place = useLocationStore((s) => s.place);
  const landmark = useLocationStore((s) => s.landmark);
  const addOrder = useOrderStore((s) => s.addOrder);

  const [step, setStep] = useState<Step>('review');
  const [method, setMethod] = useState<PayMethod>('card');
  const [bank, setBank] = useState(BANKS[0]!.code);
  const [pickingPlace, setPickingPlace] = useState(false);
  const [placed, setPlaced] = useState<Order | null>(null);

  // Every time checkout opens it starts fresh on the review step.
  useEffect(() => {
    if (visible) {
      setStep('review');
      setPickingPlace(false);
      setPlaced(null);
    }
  }, [visible]);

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
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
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

  const pay = () => {
    if (method === 'card') setStep('card');
    else if (method === 'transfer') setStep('transfer');
    else if (method === 'ussd') setStep('ussd');
    else finish(false);
  };

  const backToReview = () => setStep('review');
  const ussdCode = `*${bank}*000*${total}#`;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={step === 'done' ? onClose : backToReview}>
      <View style={[styles.root, { paddingTop: Math.max(insets.top, 12), paddingBottom: Math.max(insets.bottom, 12) }]}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.col}>
          <Animated.View key={step} entering={step === 'review' ? FadeIn.duration(160) : SlideInRight.duration(260)} style={styles.flex}>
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
                      <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setPickingPlace(true)}>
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

            {step === 'card' && <CardStep total={total} onBack={backToReview} onSubmit={() => setStep('otp')} />}
            {step === 'otp' && <OtpStep total={total} onBack={() => setStep('card')} onVerified={() => finish(true)} />}

            {step === 'transfer' && (
              <View style={styles.flex}>
                <StepHeader title="Bank transfer" onBack={backToReview} />
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                  <Text style={styles.help}>Send exactly {formatNaira(total)} from your bank app to this account. We start packing once it lands.</Text>
                  <View style={styles.detail}>
                    <Detail label="Bank" value={TRANSFER_ACCOUNT.bank} />
                    <Detail label="Account number" value={TRANSFER_ACCOUNT.number} big />
                    <Detail label="Account name" value={TRANSFER_ACCOUNT.name} />
                    <Detail label="Amount" value={formatNaira(total)} big />
                  </View>
                </ScrollView>
                <Cta label="I have sent the money" onPress={() => finish(false)} />
              </View>
            )}

            {step === 'ussd' && (
              <View style={styles.flex}>
                <StepHeader title="Pay with USSD" onBack={backToReview} />
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                  <Text style={styles.help}>Pick your bank, then dial the code from the phone number linked to your account.</Text>
                  <View style={styles.bankRow}>
                    {BANKS.map((b) => {
                      const on = b.code === bank;
                      return (
                        <Pressable key={b.code} accessibilityRole="button" onPress={() => setBank(b.code)} style={[styles.bankChip, on && styles.bankChipOn]}>
                          <Text style={[styles.bankText, on && { color: colors.white }]}>{b.name}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <View style={styles.dial}>
                    <Text style={styles.dialLabel}>Dial</Text>
                    <Text selectable style={styles.dialCode}>
                      {ussdCode}
                    </Text>
                    <Text style={styles.sub}>to pay {formatNaira(total)}</Text>
                  </View>
                </ScrollView>
                <Cta label="I have paid" onPress={() => finish(false)} />
              </View>
            )}

            {step === 'done' && placed && (
              <View style={styles.flex}>
                <View style={styles.doneBody}>
                  <View style={styles.badge}>
                    <Icon name="check" size={34} color={colors.white} strokeWidth={3} />
                  </View>
                  <Text style={styles.doneTitle}>Order placed</Text>
                  <Text style={styles.doneSub}>
                    {placed.method === 'cash'
                      ? `Have ${formatNaira(shownTotal)} ready for the rider.`
                      : placed.paid
                        ? 'Payment received. Your Pepsi is on its way.'
                        : 'We are confirming your payment. Your Pepsi is next.'}
                  </Text>
                  <View style={styles.doneChip}>
                    <Icon name="clock" size={14} color={colors.blue} strokeWidth={2.4} />
                    <Text style={styles.doneChipText}>Arrives in {ETA_LABEL} · #{placed.code}</Text>
                  </View>
                </View>
                <Cta label="Track my order" onPress={() => onTrack(placed.id)} />
                <Pressable accessibilityRole="button" onPress={onClose} hitSlop={8} style={styles.keep}>
                  <Text style={styles.keepText}>Keep shopping</Text>
                </Pressable>
              </View>
            )}
          </Animated.View>
        </KeyboardAvoidingView>

        {pickingPlace && (
          <View style={styles.overlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setPickingPlace(false)} accessibilityLabel="Close" />
            <View style={[styles.pickSheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
              <View style={styles.handle} />
              <LocationPicker onClose={() => setPickingPlace(false)} onConfirm={() => setPickingPlace(false)} />
            </View>
          </View>
        )}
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

function Detail({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.sub}>{label}</Text>
      <Text selectable style={big ? styles.detailBig : styles.detailValue}>
        {value}
      </Text>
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

  help: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.slate, marginTop: 4 },
  detail: { borderRadius: 24, backgroundColor: colors.ice, padding: 16, gap: 14 },
  detailRow: { gap: 2 },
  detailValue: { fontFamily: fonts.bodyStrong, fontSize: 16, color: colors.black },
  detailBig: { fontFamily: fonts.display, fontSize: 24, color: colors.blue, includeFontPadding: false },
  bankRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bankChip: { height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  bankChipOn: { backgroundColor: colors.blue },
  bankText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black },
  dial: { alignItems: 'center', gap: 6, padding: 22, borderRadius: 24, backgroundColor: colors.ice },
  dialLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.slate },
  dialCode: { fontFamily: fonts.display, fontSize: 28, color: colors.blue, includeFontPadding: false },

  doneBody: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  badge: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  doneTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.black, includeFontPadding: false },
  doneSub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.slate, textAlign: 'center', maxWidth: 300 },
  doneChip: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 42, paddingHorizontal: 16, borderRadius: 21, backgroundColor: colors.ice, marginTop: 6 },
  doneChipText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black },
  keep: { alignSelf: 'center', paddingVertical: 14 },
  keepText: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.slate },

  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(10, 10, 16, 0.55)', justifyContent: 'flex-end', alignItems: 'center' },
  pickSheet: { width: '100%', maxWidth: MAX_W, maxHeight: '90%', backgroundColor: colors.white, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20, paddingTop: 10 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: 14 },
});
