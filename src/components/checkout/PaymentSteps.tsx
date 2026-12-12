import { memo, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { formatNaira } from '../../content/home';
import { Icon } from '../ui/Icon';
import { Cta, StepHeader } from './shared';

const noRing = Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0, outlineColor: 'transparent' } as object) : null;

const digits = (v: string) => v.replace(/\D/g, '');
const fmtCard = (v: string) => digits(v).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const fmtExpiry = (v: string) => {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

function expiryOk(v: string): boolean {
  const d = digits(v);
  if (d.length !== 4) return false;
  const mm = Number(d.slice(0, 2));
  const yy = Number(d.slice(2));
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  const curYY = now.getFullYear() % 100;
  return yy > curYY || (yy === curYY && mm >= now.getMonth() + 1);
}

type CardProps = { total: number; onBack: () => void; onSubmit: () => void };

/**
 * Card details. They live in this component's state only and are dropped when it unmounts.
 * Never send raw card numbers to our own server. Swap this form for the payment provider's hosted fields
 * (Paystack, Flutterwave) when the backend lands.
 */
export const CardStep = memo(function CardStep({ total, onBack, onSubmit }: CardProps) {
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [touched, setTouched] = useState(false);

  const numOk = digits(number).length === 16;
  const expOk = expiryOk(expiry);
  const cvvOk = digits(cvv).length === 3;
  const valid = numOk && expOk && cvvOk;

  const box = (ok: boolean, focusedBorder = false) => [styles.box, touched && !ok && styles.boxBad, focusedBorder && styles.boxOn];

  return (
    <View style={styles.flex}>
      <StepHeader title="Card payment" onBack={onBack} />
      <View style={styles.amount}>
        <View style={styles.secure}>
          <Icon name="lock" size={12} color={colors.slate} strokeWidth={2.2} />
          <Text style={styles.secureText}>Secure checkout</Text>
        </View>
        <Text style={styles.amountText}>{formatNaira(total)}</Text>
      </View>

      <Text style={styles.label}>Card number</Text>
      <View style={box(numOk)}>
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
        <View style={styles.flex}>
          <Text style={styles.label}>Expiry</Text>
          <View style={box(expOk)}>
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
        <View style={styles.flex}>
          <Text style={styles.label}>CVV</Text>
          <View style={box(cvvOk)}>
            <TextInput
              value={cvv}
              onChangeText={(v) => setCvv(digits(v).slice(0, 3))}
              placeholder="123"
              placeholderTextColor={colors.slate}
              keyboardType="number-pad"
              secureTextEntry
              autoComplete="cc-csc"
              maxLength={3}
              style={[styles.input, noRing]}
            />
          </View>
        </View>
      </View>

      {touched && !valid && <Text style={styles.error}>Check the card number, expiry and CVV.</Text>}
      <View style={styles.note}>
        <Icon name="lock" size={13} color={colors.slate} strokeWidth={2.2} />
        <Text style={styles.noteText}>Your card details are encrypted</Text>
      </View>

      <View style={styles.spacer} />
      <Cta
        label={`Pay ${formatNaira(total)}`}
        disabled={touched && !valid}
        onPress={() => {
          if (!valid) setTouched(true);
          else onSubmit();
        }}
      />
    </View>
  );
});

type OtpProps = { total: number; onBack: () => void; onVerified: () => void };
const OTP_LEN = 6;
const RESEND_S = 45;

/** Six digit code. The demo accepts any six digits. Verify with the payment provider when it is wired. */
export const OtpStep = memo(function OtpStep({ total, onBack, onVerified }: OtpProps) {
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(RESEND_S);
  const ref = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const full = code.length === OTP_LEN;

  return (
    <View style={styles.flex}>
      <StepHeader title="Authorise payment" onBack={onBack} />
      <View style={styles.amount}>
        <Text style={styles.amountText}>{formatNaira(total)}</Text>
        <Text style={styles.otpHelp}>Enter the 6 digit code your bank sent to your phone to complete this payment.</Text>
      </View>

      <Pressable accessibilityLabel="Enter code" onPress={() => ref.current?.focus()} style={styles.otpRow}>
        {Array.from({ length: OTP_LEN }, (_, i) => (
          <View key={i} style={[styles.otpBox, i === code.length && !full && styles.otpActive, code[i] ? styles.otpFilled : null]}>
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
        <Pressable accessibilityRole="button" onPress={() => { setCode(''); setLeft(RESEND_S); }} style={styles.resendBtn}>
          <Text style={styles.resendLink}>Resend code</Text>
        </Pressable>
      )}

      <View style={styles.spacer} />
      <Cta label="Verify and pay" disabled={!full} onPress={onVerified} />
    </View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  spacer: { flex: 1, minHeight: 20 },
  amount: { alignItems: 'center', gap: 6, paddingVertical: 14 },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  secureText: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  amountText: { fontFamily: fonts.display, fontSize: 38, color: colors.black, includeFontPadding: false },
  label: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black, marginTop: 14, marginBottom: 6 },
  box: {
    height: 54,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.ice,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  boxBad: { borderColor: colors.red },
  boxOn: { borderColor: colors.blue },
  input: { flex: 1, height: '100%', fontFamily: fonts.body, fontSize: 16, color: colors.black, padding: 0 },
  pair: { flexDirection: 'row', gap: 12 },
  error: { fontFamily: fonts.body, fontSize: 12, color: colors.red, marginTop: 10 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  noteText: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  otpHelp: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.slate, textAlign: 'center', maxWidth: 300 },
  otpRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 18 },
  otpBox: { width: 46, height: 56, borderRadius: 14, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  otpActive: { borderColor: colors.blue },
  otpFilled: { borderColor: colors.black },
  otpDigit: { fontFamily: fonts.display, fontSize: 22, color: colors.black, includeFontPadding: false },
  hiddenInput: { position: 'absolute', opacity: 0, width: '100%', height: '100%' },
  resend: { fontFamily: fonts.body, fontSize: 13, color: colors.slate, textAlign: 'center', marginTop: 18 },
  resendTime: { fontFamily: fonts.bodyStrong, color: colors.red },
  resendBtn: { alignSelf: 'center', marginTop: 18 },
  resendLink: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.blue },
});
