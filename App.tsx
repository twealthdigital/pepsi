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
import { BubbleHandoff } from './src/components/loading/BubbleHandoff';
import { authExit } from './src/store/transition';
import { useAuthStore } from './src/store/authStore';
import { colors } from './src/theme/colors';

const EXIT_MS = 780;

export default function App() {
  const fontsReady = useBootFonts();
  const { width } = useWindowDimensions();
  const stage = useAppStore((s) => s.stage);
  const setStage = useAppStore((s) => s.setStage);
  const handoff = useAppStore((s) => s.handoff);
  const setHandoff = useAppStore((s) => s.setHandoff);
  // Google / Apple sign in: the white cover is fully on, so home can mount underneath. No slide, the wave reveals it.
  const onCovered = useCallback(() => setStage('home'), [setStage]);
  const onHandoffDone = useCallback(() => setHandoff(false), [setHandoff]);
  // Every start, reload included, plays the load screen first. The session is memory only, so nobody is signed in
  // at this point and the load screen goes on to onboarding.
  const onLoaded = useCallback(
    () => setStage(useAuthStore.getState().user ? 'home' : 'onboarding'),
    [setStage],
  );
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
    }
    setReady(true);
  }, [hydrated, ready, user]);

  useEffect(() => {
    if (stage === 'home' && useAppStore.getState().handoff) {
      // The cover is hiding the auth page. Drop it where it is and leave home exactly in place for the wave.
      authExit.value = 1;
      setAuthGone(true);
    } else if (stage === 'home') {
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
      <StatusBar style={stage === 'home' || handoff ? 'dark' : 'light'} />
      {/* A saved session keeps home warm under the loader, so the wipe lands right on it. */}
      {(stage === 'home' || (stage === 'loading' && !!user)) && (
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
      {((stage === 'loading' && !user) || stage === 'onboarding' || (stage === 'auth' && !onboardingGone)) && (
        <OnboardingScreen ready={stage !== 'loading'} leaving={stage === 'auth'} onLeft={onOnboardingLeft} />
      )}
      {stage === 'loading' && <LoadingScreen onDone={onLoaded} />}
      {handoff && <BubbleHandoff onCovered={onCovered} onDone={onHandoffDone} />}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pulled: { transformOrigin: 'left center' },
  boot: { flex: 1, backgroundColor: colors.black },
});
