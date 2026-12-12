import { memo, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ComponentProps } from 'react';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { formatNaira } from '../content/home';
import { ORDER_STAGES, formatDate } from '../content/checkout';
import { stageIndexFor, useOrderStore, type Order } from '../store/orderStore';
import { Icon } from '../components/ui/Icon';
import { OrderDetail, paymentNote } from '../components/orders/OrderDetail';
import { RemoveOrderButton } from '../components/orders/RemoveOrderButton';

type Props = {
  /** Order to open straight away, set when checkout sends the person here to track it. */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  onStartShopping: () => void;
  bottomRoom: number;
  onScroll: ComponentProps<typeof ScrollView>['onScroll'];
};

function summary(o: Order): string {
  const parts = o.lines.slice(0, 2).map((l) => `${l.qty} × ${l.name}`);
  const more = o.lines.length - parts.length;
  return parts.join(', ') + (more > 0 ? ` +${more} more` : '');
}

/** Every order placed through checkout, newest first. Stage follows the clock until a backend sends real status. */
export const OrdersScreen = memo(function OrdersScreen({ openId, onOpenChange, onStartShopping, bottomRoom, onScroll }: Props) {
  const orders = useOrderStore((s) => s.orders);
  const removeOrder = useOrderStore((s) => s.removeOrder);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  const open = orders.find((o) => o.id === openId) ?? null;

  return (
    <View style={styles.flex}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: bottomRoom }]}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.page}>
          <Text style={styles.title}>Your orders</Text>

          {orders.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyCircle}>
                <Icon name="receipt" size={30} color={colors.blue} strokeWidth={1.8} />
              </View>
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptyBody}>Orders you place show up here, with live tracking.</Text>
              <Pressable accessibilityRole="button" onPress={onStartShopping} style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Start picking</Text>
              </Pressable>
            </View>
          ) : (
            orders.map((o) => {
              const idx = stageIndexFor(o, now);
              const delivered = idx === ORDER_STAGES.length - 1;
              return (
                <Pressable
                  key={o.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Order ${o.code}, ${ORDER_STAGES[idx]!.title}`}
                  onPress={() => onOpenChange(o.id)}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.flex}>
                      <Text style={styles.code}>#{o.code}</Text>
                      <Text style={styles.sub}>{formatDate(o.createdAt)}</Text>
                    </View>
                    <View style={[styles.pill, delivered && styles.pillDone]}>
                      <Text style={[styles.pillText, delivered && { color: colors.slate }]}>{ORDER_STAGES[idx]!.title}</Text>
                    </View>
                  </View>
                  <Text style={styles.items} numberOfLines={1}>
                    {summary(o)}
                  </Text>
                  <View style={styles.bar}>
                    {ORDER_STAGES.map((st, i) => (
                      <View key={st.key} style={[styles.seg, i <= idx && styles.segOn]} />
                    ))}
                  </View>
                  <View style={styles.cardBottom}>
                    <Text style={styles.sub}>{paymentNote(o)}</Text>
                    <Text style={styles.total}>{formatNaira(o.total)}</Text>
                  </View>
                  <View style={styles.cardActions}>
                    <RemoveOrderButton onRemove={() => removeOrder(o.id)} />
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
      <OrderDetail
        order={open}
        now={now}
        onClose={() => onOpenChange(null)}
        onRemove={(id) => {
          onOpenChange(null);
          removeOrder(id);
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  page: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 14 },
  title: { fontFamily: fonts.display, fontSize: 28, color: colors.black, includeFontPadding: false, marginBottom: 2 },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  card: { borderRadius: 24, backgroundColor: colors.ice, padding: 16, gap: 10, maxWidth: 560, width: '100%' },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  code: { fontFamily: fonts.display, fontSize: 17, color: colors.black, includeFontPadding: false },
  pill: { height: 28, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  pillDone: { backgroundColor: colors.white },
  pillText: { fontFamily: fonts.bodyStrong, fontSize: 12, color: colors.white },
  items: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.black },
  bar: { flexDirection: 'row', gap: 5 },
  seg: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.white },
  segOn: { backgroundColor: colors.blue },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  total: { fontFamily: fonts.display, fontSize: 16, color: colors.black, fontVariant: ['tabular-nums'] },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 60 },
  emptyCircle: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  emptyTitle: { fontFamily: fonts.display, fontSize: 21, color: colors.black },
  emptyBody: { fontFamily: fonts.body, fontSize: 14, color: colors.slate, textAlign: 'center', maxWidth: 280 },
  emptyBtn: { marginTop: 10, height: 50, paddingHorizontal: 28, borderRadius: 25, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  emptyBtnText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.white },
});
