import { useCallback } from 'react';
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

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={stage === 'loading' || stage === 'onboarding' ? 'light' : 'dark'} />
      {/* Onboarding mounts under the loader so its videos are warm when the wipe ends. */}
      {(stage === 'loading' || stage === 'onboarding') && <OnboardingScreen ready={stage === 'onboarding'} />}
      {stage === 'loading' && <LoadingScreen onDone={onLoaded} />}
      {stage === 'auth' && <AuthScreen />}
    </SafeAreaProvider>
  );
}
