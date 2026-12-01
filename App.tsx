import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBootFonts } from './src/hooks/useBootFonts';
import { useAppStore } from './src/store/appStore';
import { LoadingScreen } from './src/screens/LoadingScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';

const PUSH_MS = 560;

export default function App() {
  const fontsReady = useBootFonts();
  const { width } = useWindowDimensions();
  const stage = useAppStore((s) => s.stage);
  const setStage = useAppStore((s) => s.setStage);
  const onLoaded = useCallback(() => setStage('onboarding'), [setStage]);
  // Onboarding stays mounted on top of auth while it fades out.
  const [onboardingGone, setOnboardingGone] = useState(false);
  const onOnboardingLeft = useCallback(() => setOnboardingGone(true), []);
  useEffect(() => {
    if (stage === 'loading') setOnboardingGone(false);
  }, [stage]);

  // Home pushes in from the right and drags auth off to the left in lockstep.
  const push = useSharedValue(0);
  const [authGone, setAuthGone] = useState(false);
  useEffect(() => {
    if (stage === 'home') {
      push.value = withTiming(1, { duration: PUSH_MS, easing: Easing.bezier(0.65, 0, 0.2, 1) }, (finished) => {
        if (finished) scheduleOnRN(setAuthGone, true);
      });
    } else {
      push.value = 0;
      setAuthGone(false);
    }
  }, [stage, push]);

  const authStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -push.value * width }] }));
  const homeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - push.value) * width }] }));

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {(stage === 'auth' || (stage === 'home' && !authGone)) && (
        <Animated.View style={[StyleSheet.absoluteFill, authStyle]}>
          <AuthScreen />
        </Animated.View>
      )}
      {stage === 'home' && (
        <Animated.View style={[StyleSheet.absoluteFill, homeStyle]}>
          <HomeScreen />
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
