import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, useWindowDimensions } from 'react-native';

/**
 * How much of the bottom of the screen the keyboard covers, plus the full screen height.
 * Native uses keyboard events. On a narrow web view (phone emulators, mobile browsers) the keyboard
 * shrinks the viewport, so the loss against the height from before the field was focused is treated as the keyboard.
 * Web only counts it while a text field is focused, so resizing the window or a phone frame can never be mistaken
 * for a keyboard (that used to float sheets above the bottom edge).
 */
export function useKeyboardInset() {
  const { width, height } = useWindowDimensions();
  const [native, setNative] = useState(0);
  const [typing, setTyping] = useState(false);
  const tallest = useRef(height);
  if (Platform.OS === 'web') {
    // Follow the real height until a field is focused. While typing, keep the pre keyboard height.
    if (!typing || height > tallest.current) tallest.current = height;
  }

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const doc = (globalThis as { document?: any }).document;
    if (!doc) return;
    const check = () => {
      const el = doc.activeElement;
      setTyping(!!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || !!el.isContentEditable));
    };
    const afterBlur = () => setTimeout(check, 0);
    doc.addEventListener('focusin', check);
    doc.addEventListener('focusout', afterBlur);
    return () => {
      doc.removeEventListener('focusin', check);
      doc.removeEventListener('focusout', afterBlur);
    };
  }, []);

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
  const lost = narrow && typing ? tallest.current - height : 0;
  return { kb: lost > 80 ? lost : 0, fullHeight: narrow && typing ? tallest.current : height };
}
