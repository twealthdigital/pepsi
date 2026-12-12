import { memo, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { formatNaira } from '../../content/home';
import { BANKS, TRANSFER_ACCOUNT } from '../../content/checkout';
import { Cta, SheetHeader } from './shared';

type Props = { total: number; onClose: () => void; onPaid: () => void };

function useBusy(onDone: () => void) {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  return {
    busy,
    run: () => {
      setBusy(true);
      timer.current = setTimeout(onDone, 900);
    },
  };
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

/** Bank transfer sheet. Sample account until the payment provider issues one per order. */
export const TransferSheet = memo(function TransferSheet({ total, onClose, onPaid }: Props) {
  const { busy, run } = useBusy(onPaid);
  return (
    <View>
      <SheetHeader title="Bank transfer" onClose={onClose} />
      <Text style={styles.help}>Send exactly {formatNaira(total)} from your bank app to this account. We start packing once it lands.</Text>
      <View style={styles.detail}>
        <Detail label="Bank" value={TRANSFER_ACCOUNT.bank} />
        <Detail label="Account number" value={TRANSFER_ACCOUNT.number} big />
        <Detail label="Account name" value={TRANSFER_ACCOUNT.name} />
        <Detail label="Amount" value={formatNaira(total)} big />
      </View>
      <View style={styles.cta}>
        <Cta label="I have sent the money" loading={busy} onPress={run} />
      </View>
    </View>
  );
});

/** USSD sheet. The dial code is a sample pattern until the provider supplies real ones. */
export const UssdSheet = memo(function UssdSheet({ total, onClose, onPaid }: Props) {
  const [bank, setBank] = useState(BANKS[0]!.code);
  const { busy, run } = useBusy(onPaid);
  return (
    <View>
      <SheetHeader title="Pay with USSD" onClose={onClose} />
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
        <Text style={styles.sub}>Dial</Text>
        <Text selectable style={styles.dialCode}>{`*${bank}*000*${total}#`}</Text>
        <Text style={styles.sub}>to pay {formatNaira(total)}</Text>
      </View>
      <View style={styles.cta}>
        <Cta label="I have paid" loading={busy} onPress={run} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  cta: { marginTop: 22 },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  help: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.slate, marginBottom: 14 },
  detail: { borderRadius: 24, backgroundColor: colors.ice, padding: 16, gap: 14 },
  detailRow: { gap: 2 },
  detailValue: { fontFamily: fonts.bodyStrong, fontSize: 16, color: colors.black },
  detailBig: { fontFamily: fonts.display, fontSize: 24, color: colors.blue, includeFontPadding: false },
  bankRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  bankChip: { height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  bankChipOn: { backgroundColor: colors.blue },
  bankText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black },
  dial: { alignItems: 'center', gap: 6, padding: 22, borderRadius: 24, backgroundColor: colors.ice },
  dialCode: { fontFamily: fonts.display, fontSize: 28, color: colors.blue, includeFontPadding: false },
});
