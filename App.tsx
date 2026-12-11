import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBootFonts } from './src/hooks/useBootFonts';
import { useAppStore } from './src/store/appStore';
import { LoadingScreen } from './src/screens/LoadingScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { authExit } from './src/store/transition';
import { useAuthStore } from './src/store/authStore';
import { colors } from './src/theme/colors';

const EXIT_MS = 780;

export default function App() {
  const fontsReady = useBootFonts();
  const { width } = useWindowDimensions();
  const stage = useAppStore((s) => s.stage);
  const setStage = useAppStore((s) => s.setStage);
  const onLoaded = useCallback(() => setStage('onboarding'), [setStage]);
  // A saved session skips loading, onboarding and auth and opens straight on home.
  // Nothing renders until the saved session has been read, so there is no flash of the wrong screen.
  const hydrated = useAuthStore((s) => s.hydrated);
  const user = useAuthStore((s) => s.user);
  const [ready, setReady] = useState(false);

  // Onboarding stays mounted on top of auth while it fades out.
  const [onboardingGone, setOnboardingGone] = useState(false);
  const onOnboardingLeft = useCallback(() => setOnboardingGone(true), []);
  useEffect(() => {
    if (stage === 'loading') setOnboardingGone(false);
  }, [stage]);

  // The auth page is the bedspread. The button arrow grabs it, it stretches a little as it is
  // pulled to the right, and home is already lying underneath.
  const [authGone, setAuthGone] = useState(false);
  useEffect(() => {
    if (!hydrated || ready) return;
    if (user) {
      authExit.value = 1;
      setAuthGone(true);
      setOnboardingGone(true);
      setStage('home');
    }
    setReady(true);
  }, [hydrated, ready, user, setStage]);

  useEffect(() => {
    if (stage === 'home') {
      authExit.value = withTiming(1, { duration: EXIT_MS, easing: Easing.bezier(0.5, 0, 0.2, 1) }, (finished) => {
        if (finished) scheduleOnRN(setAuthGone, true);
      });
    } else {
      authExit.value = 0;
      setAuthGone(false);
    }
  }, [stage]);

  const authStyle = useAnimatedStyle(() => {
    const p = authExit.value;
    const pull = Math.sin(Math.PI * p);
    return {
      transform: [{ translateX: p * width }, { scaleX: 1 + 0.05 * pull }, { skewY: `${pull * 1.5}deg` }],
    };
  });
  const homeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -(1 - authExit.value) * width * 0.2 }] }));

  if (!fontsReady) return null;
  if (!ready) return <View style={styles.boot} />;

  return (
    <SafeAreaProvider>
      <StatusBar style={stage === 'home' ? 'dark' : 'light'} />
      {stage === 'home' && (
        <Animated.View style={[StyleSheet.absoluteFill, homeStyle]}>
          <HomeScreen />
        </Animated.View>
      )}
      {(stage === 'auth' || (stage === 'home' && !authGone)) && (
        <Animated.View style={[StyleSheet.absoluteFill, styles.pulled, authStyle]}>
          <AuthScreen />
        </Animated.View>
      )}
      {/* Onboarding mounts under the loader so its videos are warm when the wipe ends. */}
      {(stage === 'loading' || stage === 'onboarding' || (stage === 'auth' && !onboardingGone)) && (
        <OnboardingScreen ready={stage !== 'loading'} leaving={stage === 'auth'} onLeft={onOnboardingLeft} />
      )}
      {stage === 'loading' && <LoadingScreen onDone={onLoaded} />}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pulled: { transformOrigin: 'left center' },
  boot: { flex: 1, backgroundColor: colors.black },
});
