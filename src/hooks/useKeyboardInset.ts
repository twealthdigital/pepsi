import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, useWindowDimensions } from 'react-native';

/**
 * How much of the bottom of the screen the keyboard covers, plus the full screen height.
 * Native uses keyboard events. On a narrow web view (phone emulators, mobile browsers) the keyboard
 * shrinks the viewport, so the loss against the tallest height seen is treated as the keyboard.
 */
export function useKeyboardInset() {
  const { width, height } = useWindowDimensions();
  const [native, setNative] = useState(0);
  const tallest = useRef(height);
  if (Platform.OS === 'web' && height > tallest.current) tallest.current = height;

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) => setNative(e.endCoordinates.height));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setNative(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (Platform.OS !== 'web') return { kb: native, fullHeight: height };
  const narrow = width < 600;
  const lost = narrow ? tallest.current - height : 0;
  return { kb: lost > 80 ? lost : 0, fullHeight: narrow ? tallest.current : height };
}
