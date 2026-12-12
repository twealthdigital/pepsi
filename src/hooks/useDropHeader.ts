import { useCallback, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useSharedValue, withTiming } from 'react-native-reanimated';
import { easings } from '../theme/motion';

/** How far the page has to scroll before the fixed header is allowed to drop in. */
const SHOW_AFTER = 90;
/** Ignore tiny jitters so the header does not flicker. */
const DEAD_ZONE = 4;

/**
 * Drives the fixed header: it drops in while the person scrolls down the page and tucks away again on the way up
 * (and at the very top, where the normal header is on screen). `progress` runs 0 (hidden) to 1 (shown).
 */
export function useDropHeader() {
  const progress = useSharedValue(0);
  const last = useRef(0);
  const shown = useRef(false);

  const go = useCallback(
    (next: boolean, ms: number) => {
      shown.current = next;
      progress.value = withTiming(next ? 1 : 0, { duration: ms, easing: easings.swell });
    },
    [progress],
  );

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const dy = y - last.current;
      last.current = y;
      let next = shown.current;
      if (y <= SHOW_AFTER) next = false;
      else if (dy > DEAD_ZONE) next = true;
      else if (dy < -DEAD_ZONE) next = false;
      if (next !== shown.current) go(next, 280);
    },
    [go],
  );

  /** Call when the page changes, so the header starts hidden on the new page. */
  const reset = useCallback(() => {
    last.current = 0;
    go(false, 180);
  }, [go]);

  return { progress, onScroll, reset };
}
