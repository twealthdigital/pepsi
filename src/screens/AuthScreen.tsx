import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, FadeOutUp, LinearTransition, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { onboardingSlides } from '../content/onboarding';
import { useAppStore } from '../store/appStore';
import { MediaFill } from '../components/media/MediaFill';
import { Logo } from '../components/ui/Logo';
import { Field, type InputHandle } from '../components/ui/Field';
import { PillButton } from '../components/ui/PillButton';
import { Reveal } from '../components/ui/Reveal';
import { SegmentedToggle } from '../components/ui/SegmentedToggle';

type Mode = 'signin' | 'signup';
type Errors = Partial<Record<'name' | 'email' | 'password', string>>;

const MODES = [
  { value: 'signin', label: 'SIGN IN' },
  { value: 'signup', label: 'SIGN UP' },
] as const;

/** The card waits for the onboarding sheet to lift away, then springs up with a small bounce. */
export const AUTH_ENTER_DELAY = 120;
const VERIFY_MS = 1500;
const CARD_SPRING = { damping: 13, stiffness: 120, mass: 0.9 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BG = onboardingSlides[onboardingSlides.length - 1].media;

export const AuthScreen = memo(function AuthScreen() {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const setStage = useAppStore((s) => s.setStage);

  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const emailRef = useRef<InputHandle>(null);
  const passwordRef = useRef<InputHandle>(null);

  const rise = useSharedValue(0);
  useEffect(() => {
    rise.value = withDelay(AUTH_ENTER_DELAY, withSpring(1, CARD_SPRING));
  }, [rise]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, rise.value * 6),
    transform: [{ translateY: (1 - rise.value) * height * 0.7 }],
  }));

  const switchMode = useCallback((m: Mode) => {
    if (loading) return;
    setMode(m);
    setErrors({});
    Haptics.selectionAsync().catch(() => {});
  }, [loading]);

  const submit = useCallback(() => {
    if (loading) return;
    const next: Errors = {};
    if (mode === 'signup' && name.trim().length < 2) next.name = 'Tell us what to call you.';
    if (!EMAIL.test(email.trim())) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Use at least 8 characters.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    setLoading(true);
    // No backend yet. Swap this timer for the sign in / sign up request, then go home on success.
    timer.current = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setStage('home');
    }, VERIFY_MS);
  }, [mode, name, email, password, loading, setStage]);

  const isSignup = mode === 'signup';

  return (
    <View style={styles.root}>
      {/* Dark Pepsi pour sits behind everything. The extra scrim keeps the card the star. */}
      <View style={StyleSheet.absoluteFill}>
        <MediaFill media={BG} playing />
        <View pointerEvents="none" style={styles.dim} />
      </View>

      <Reveal active delay={AUTH_ENTER_DELAY + 120} distance={-20} style={[styles.logo, { top: insets.top + 16 }]}>
        <Logo size={56} />
      </Reveal>

      <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={styles.kav} pointerEvents="box-none">
        <Animated.View
          layout={LinearTransition.springify().damping(18).stiffness(160)}
          style={[styles.card, { paddingBottom: Math.max(insets.bottom, 16) + 16 }, cardStyle]}
        >
            <View style={styles.stack}>
              <Reveal active delay={AUTH_ENTER_DELAY + 80} distance={20}>
                <SegmentedToggle options={MODES} value={mode} onChange={switchMode} />
              </Reveal>

              <Reveal active delay={AUTH_ENTER_DELAY + 140} distance={24}>
                <Text style={styles.title}>{isSignup ? 'Join the fizz' : 'Welcome back'}</Text>
                <Text style={styles.body}>
                  {isSignup ? 'Create your account and pop the day open.' : 'Sign in to pick up where you left off.'}
                </Text>
              </Reveal>

              <Reveal active delay={AUTH_ENTER_DELAY + 200} distance={28} style={styles.fields}>
                {isSignup && (
                  <Animated.View entering={FadeInDown.springify().damping(16)} exiting={FadeOutUp.duration(140)}>
                    <Field
                      label="FULL NAME"
                      value={name}
                      onChangeText={setName}
                      placeholder="Your name"
                      autoCapitalize="words"
                      autoComplete="name"
                      textContentType="name"
                      returnKeyType="next"
                      onSubmitEditing={() => emailRef.current?.focus()}
                      error={errors.name}
                    />
                  </Animated.View>
                )}
                <Field
                  ref={emailRef}
                  label="EMAIL"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  error={errors.email}
                />
                <Field
                  ref={passwordRef}
                  label="PASSWORD"
                  value={password}
                  onChangeText={setPassword}
                  placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                  secureToggle
                  autoCapitalize="none"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  textContentType={isSignup ? 'newPassword' : 'password'}
                  returnKeyType="go"
                  onSubmitEditing={submit}
                  error={errors.password}
                />
              </Reveal>

              <Reveal active delay={AUTH_ENTER_DELAY + 260} distance={30}>
                <PillButton
                  label={loading ? 'Verifying' : isSignup ? 'Create account' : 'Sign in'}
                  color="black"
                  loading={loading}
                  onPress={submit}
                />
              </Reveal>

              <Animated.View entering={FadeIn.delay(AUTH_ENTER_DELAY + 400)} style={styles.footer}>
                <Text style={styles.footerText}>{isSignup ? 'Already have an account?' : 'New here?'}</Text>
                <Pressable onPress={() => switchMode(isSignup ? 'signin' : 'signup')} accessibilityRole="button" hitSlop={8}>
                  <Text style={styles.footerLink}>{isSignup ? 'Sign in' : 'Create an account'}</Text>
                </Pressable>
              </Animated.View>
            </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: colors.black, opacity: 0.45 },
  logo: { position: 'absolute', left: 24 },
  kav: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  card: {
    width: '100%',
    backgroundColor: colors.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 24,
    paddingHorizontal: 24,
  },
  stack: { gap: 16 },
  fields: { gap: 14 },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, color: colors.black, includeFontPadding: false },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.black, marginTop: 6 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  footerText: { fontFamily: fonts.body, fontSize: 14, color: colors.black },
  footerLink: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.blue },
});
