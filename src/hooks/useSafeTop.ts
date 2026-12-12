import { Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Extra air under the status bar so nothing hugs the clock or the camera cutout. */
const BREATHING = 120;
/**
 * Browsers report a top inset of 0 even when a phone frame draws a status bar and a Dynamic Island over the page.
 * 54 clears a modern iPhone's status bar, so web previews match what a real phone does.
 */
const WEB_FLOOR = 54;

/**
 * How far from the top edge content must start so it never sits under the status bar or camera cutout.
 * Use this for every screen's top padding instead of reading `insets.top` directly, so every screen agrees.
 */
export function useSafeTop(): number {
  const insets = useSafeAreaInsets();
  const floor = Platform.OS === 'web' ? WEB_FLOOR : Platform.OS === 'android' ? Math.max((StatusBar.currentHeight ?? 0) - 8, 12) : 0;
  return Math.max(insets.top, floor) + BREATHING;
}
