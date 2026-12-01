import { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBootFonts } from './src/hooks/useBootFonts';
import { useAppStore } from './src/store/appStore';
import { LoadingScreen } from './src/screens/LoadingScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { AuthScreen } from './src/screens/AuthScreen';

export default function App() {
  const fontsReady = useBootFonts();
  const stage = useAppStore((s) => s.stage);
  const setStage = useAppStore((s) => s.setStage);
  const onLoaded = useCallback(() => setStage('onboarding'), [setStage]);
  // Onboarding stays mounted on top of auth while its sheet lifts away and it fades out.
  const [onboardingGone, setOnboardingGone] = useState(false);
  const onOnboardingLeft = useCallback(() => setOnboardingGone(true), []);
  useEffect(() => {
    if (stage === 'loading') setOnboardingGone(false);
  }, [stage]);

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={stage === 'auth' || stage === 'loading' || stage === 'onboarding' ? 'light' : 'dark'} />
      {stage === 'auth' && <AuthScreen />}
      {/* Onboarding mounts under the loader so its videos are warm when the wipe ends. */}
      {(stage === 'loading' || stage === 'onboarding' || (stage === 'auth' && !onboardingGone)) && (
        <OnboardingScreen ready={stage !== 'loading'} leaving={stage === 'auth'} onLeft={onOnboardingLeft} />
      )}
      {stage === 'loading' && <LoadingScreen onDone={onLoaded} />}
    </SafeAreaProvider>
  );
}
