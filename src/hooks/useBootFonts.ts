import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Loads brand fonts, then hands the screen over from the native splash. */
export function useBootFonts(): boolean {
  const [loaded, error] = useFonts({
    ArchivoBlack_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  });
  const ready = loaded || !!error;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  return ready;
}
