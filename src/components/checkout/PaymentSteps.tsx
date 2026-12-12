import { memo, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { formatNaira } from '../../content/home';
import { Icon } from '../ui/Icon';
import { Cta, SheetHeader } from './shared';

const noRing = Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0, outlineColor: 'transparent' } as object) : null;

const digits = (v: string) => v.replace(/\D/g, '');
const fmtCard = (v: string) => digits(v).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const fmtExpiry = (v: string) => {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

/** Short pause so a button press reads as work being done before the next step. */
function useBusy(ms: number, then: () => void) {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const run = () => {
    setBusy(true);
    timer.current = setTimeout(then, ms);
  };
  return { busy, run };
}

type CardProps = { total: number; onClose: () => void; onSubmit: () => void };

/**
 * Card details sheet. The demo lets any details through. Details live in this component's state only and are
 * dropped when it closes. Never send raw card numbers to our own server: swap this form for the payment
 * provider's hosted fields (Paystack, Flutterwave) when the backend lands.
 */
export const CardStep = memo(function CardStep({ total, onClose, onSubmit }: CardProps) {
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const { busy, run } = useBusy(700, onSubmit);

  return (
    <View>
      <SheetHeader title="Card payment" onClose={onClose} />
      <View style={styles.amount}>
        <View style={styles.secure}>
          <Icon name="lock" size={12} color={colors.slate} strokeWidth={2.2} />
          <Text style={styles.secureText}>Secure checkout</Text>
        </View>
        <Text style={styles.amountText}>{formatNaira(total)}</Text>
      </View>

      <Text style={styles.label}>Card number</Text>
      <View style={styles.box}>
        <TextInput
          value={number}
          onChangeText={(v) => setNumber(fmtCard(v))}
          placeholder="0000 0000 0000 0000"
          placeholderTextColor={colors.slate}
          keyboardType="number-pad"
          autoComplete="cc-number"
          maxLength={19}
          style={[styles.input, noRing]}
        />
        <Icon name="card" size={20} color={colors.slate} strokeWidth={1.8} />
      </View>

      <View style={styles.pair}>
        <View style={styles.half}>
          <Text style={styles.label}>Expiry</Text>
          <View style={styles.box}>
            <TextInput
              value={expiry}
              onChangeText={(v) => setExpiry(fmtExpiry(v))}
              placeholder="MM / YY"
              placeholderTextColor={colors.slate}
              keyboardType="number-pad"
              autoComplete="cc-exp"
              maxLength={7}
              style={[styles.input, noRing]}
            />
          </View>
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>CVV</Text>
          <View style={styles.box}>
            <TextInput
              value={cvv}
              onChangeText={(v) => setCvv(digits(v).slice(0, 4))}
              placeholder="123"
              placeholderTextColor={colors.slate}
              keyboardType="number-pad"
              secureTextEntry
              autoComplete="cc-csc"
              maxLength={4}
              style={[styles.input, noRing]}
            />
          </View>
        </View>
      </View>

      <View style={styles.note}>
        <Icon name="lock" size={13} color={colors.slate} strokeWidth={2.2} />
        <Text style={styles.noteText}>Your card details are encrypted</Text>
      </View>

      <View style={styles.cta}>
        <Cta label={`Pay ${formatNaira(total)}`} loading={busy} onPress={run} />
      </View>
    </View>
  );
});

type OtpProps = { total: number; onBack: () => void; onClose: () => void; onVerified: () => void };
const OTP_LEN = 6;
const RESEND_S = 45;

/** Code sheet. The demo lets any code through. Verify with the payment provider when it is wired. */
export const OtpStep = memo(function OtpStep({ total, onBack, onClose, onVerified }: OtpProps) {
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(RESEND_S);
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const { busy, run } = useBusy(1000, onVerified);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return (
    <View>
      <SheetHeader title="Authorise payment" onBack={onBack} onClose={onClose} />
      <View style={styles.amount}>
        <Text style={styles.amountText}>{formatNaira(total)}</Text>
        <Text style={styles.otpHelp}>Enter the 6 digit code your bank sent to your phone to complete this payment.</Text>
      </View>

      <Pressable accessibilityLabel="Enter code" onPress={() => ref.current?.focus()} style={styles.otpRow}>
        {Array.from({ length: OTP_LEN }, (_, i) => (
          <View key={i} style={[styles.otpBox, i === code.length && styles.otpActive, code[i] ? styles.otpFilled : null]}>
            <Text style={styles.otpDigit}>{code[i] ?? ''}</Text>
          </View>
        ))}
        <TextInput
          ref={ref}
          autoFocus
          value={code}
          onChangeText={(v) => setCode(digits(v).slice(0, OTP_LEN))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={OTP_LEN}
          caretHidden
          style={[styles.hiddenInput, noRing]}
        />
      </Pressable>

      {left > 0 ? (
        <Text style={styles.resend}>
          Resend code in <Text style={styles.resendTime}>0:{String(left).padStart(2, '0')}</Text>
        </Text>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setCode('');
            setLeft(RESEND_S);
          }}
          style={styles.resendBtn}
        >
          <Text style={styles.resendLink}>Resend code</Text>
        </Pressable>
      )}

      <View style={styles.cta}>
        <Cta label="Verify and pay" loading={busy} onPress={run} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  cta: { marginTop: 22 },
  amount: { alignItems: 'center', gap: 6, paddingVertical: 10 },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  secureText: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  amountText: { fontFamily: fonts.display, fontSize: 36, color: colors.black, includeFontPadding: false },
  label: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black, marginTop: 12, marginBottom: 6 },
  box: { height: 54, borderRadius: 18, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.ice, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, height: '100%', fontFamily: fonts.body, fontSize: 16, color: colors.black, padding: 0 },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  noteText: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  otpHelp: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.slate, textAlign: 'center', maxWidth: 300 },
  otpRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  otpBox: { width: 46, height: 56, borderRadius: 14, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  otpActive: { borderColor: colors.blue },
  otpFilled: { borderColor: colors.black },
  otpDigit: { fontFamily: fonts.display, fontSize: 22, color: colors.black, includeFontPadding: false },
  hiddenInput: { position: 'absolute', opacity: 0, width: '100%', height: '100%' },
  resend: { fontFamily: fonts.body, fontSize: 13, color: colors.slate, textAlign: 'center', marginTop: 16 },
  resendTime: { fontFamily: fonts.bodyStrong, color: colors.red },
  resendBtn: { alignSelf: 'center', marginTop: 16 },
  resendLink: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.blue },
});
