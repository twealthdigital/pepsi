import { memo } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { formatNaira } from '../../content/home';
import { ETA_LABEL, ORDER_STAGES, PAY_LABEL, formatDate } from '../../content/checkout';
import { stageIndexFor, type Order } from '../../store/orderStore';
import { Icon } from '../ui/Icon';

type Props = { order: Order | null; now: number; onClose: () => void };

export function paymentNote(o: Order): string {
  if (o.method === 'cash') return 'Pay the rider at the door';
  return o.paid ? 'Paid' : 'Confirming payment';
}

/** Bottom sheet with the live stage of one order, what is in it and where it is going. */
export const OrderDetail = memo(function OrderDetail({ order, now, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const stage = order ? stageIndexFor(order, now) : 0;

  return (
    <Modal visible={!!order} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close order" />
        {order && (
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <View style={styles.handle} />
            <View style={styles.head}>
              <View>
                <Text style={styles.title}>#{order.code}</Text>
                <Text style={styles.sub}>{formatDate(order.createdAt)}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Close order" hitSlop={8} onPress={onClose} style={styles.closeBtn}>
                <Icon name="close" size={18} color={colors.black} strokeWidth={2.4} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
              {stage < ORDER_STAGES.length - 1 && (
                <View style={styles.etaChip}>
                  <Icon name="clock" size={14} color={colors.blue} strokeWidth={2.4} />
                  <Text style={styles.etaText}>Arrives in {ETA_LABEL}</Text>
                </View>
              )}

              <View style={styles.timeline}>
                {ORDER_STAGES.map((st, i) => {
                  const done = i <= stage;
                  const last = i === ORDER_STAGES.length - 1;
                  return (
                    <View key={st.key} style={styles.stageRow}>
                      <View style={styles.rail}>
                        <View style={[styles.dot, done && styles.dotOn, i === stage && styles.dotNow]}>
                          {done && <Icon name="check" size={12} color={colors.white} strokeWidth={3.2} />}
                        </View>
                        {!last && <View style={[styles.line, i < stage && styles.lineOn]} />}
                      </View>
                      <View style={styles.stageText}>
                        <Text style={[styles.stageTitle, !done && styles.dim]}>{st.title}</Text>
                        <Text style={styles.sub}>{st.note}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>

              <View style={styles.card}>
                <Text style={styles.cardLabel}>Items</Text>
                {order.lines.map((l) => (
                  <View key={l.id} style={styles.lineRow}>
                    <Text style={styles.lineName} numberOfLines={1}>
                      {l.qty} × {l.name} <Text style={styles.sub}>{l.size}</Text>
                    </Text>
                    <Text style={styles.lineVal}>{formatNaira(l.price * l.qty)}</Text>
                  </View>
                ))}
                <View style={styles.divider} />
                <View style={styles.lineRow}>
                  <Text style={styles.sub}>Delivery</Text>
                  <Text style={styles.lineVal}>{order.fee === 0 ? 'Free' : formatNaira(order.fee)}</Text>
                </View>
                <View style={styles.lineRow}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalVal}>{formatNaira(order.total)}</Text>
                </View>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardLabel}>Delivering to</Text>
                <Text style={styles.lineName}>{order.address.title}</Text>
                <Text style={styles.sub}>
                  {order.address.area}
                  {order.address.landmark ? ` · ${order.address.landmark}` : ''}
                </Text>
                <View style={styles.divider} />
                <Text style={styles.cardLabel}>Payment</Text>
                <Text style={styles.lineName}>
                  {PAY_LABEL[order.method]} <Text style={styles.sub}>· {paymentNote(order)}</Text>
                </Text>
              </View>
            </ScrollView>
          </View>
        )}
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10, 10, 16, 0.55)', justifyContent: 'flex-end' },
  sheet: { width: '100%', maxWidth: 560, alignSelf: 'center', maxHeight: '90%', backgroundColor: colors.white, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20, paddingTop: 10 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: 14 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontFamily: fonts.display, fontSize: 24, color: colors.black, includeFontPadding: false },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  closeBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  body: { gap: 14, paddingBottom: 8 },
  etaChip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: colors.ice },
  etaText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.blue },
  timeline: { paddingVertical: 4 },
  stageRow: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 24 },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  dotOn: { backgroundColor: colors.blue, borderColor: colors.blue },
  dotNow: { borderColor: colors.blueDeep, shadowColor: colors.blue, shadowOpacity: 0.35, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  line: { width: 2, flex: 1, minHeight: 22, backgroundColor: colors.line },
  lineOn: { backgroundColor: colors.blue },
  stageText: { flex: 1, paddingBottom: 14 },
  stageTitle: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  dim: { color: colors.slate },
  card: { borderRadius: 22, backgroundColor: colors.ice, padding: 16, gap: 8 },
  cardLabel: { fontFamily: fonts.bodyStrong, fontSize: 12, color: colors.slate },
  lineRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  lineName: { flexShrink: 1, fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black },
  lineVal: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black, fontVariant: ['tabular-nums'] },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 2 },
  totalLabel: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  totalVal: { fontFamily: fonts.display, fontSize: 18, color: colors.black, fontVariant: ['tabular-nums'] },
});
