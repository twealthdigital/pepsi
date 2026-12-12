import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSafeTop } from '../../hooks/useSafeTop';
import { colors } from '../../theme/colors';
import { easings } from '../../theme/motion';
import { useKeyboardInset } from '../../hooks/useKeyboardInset';

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Wrap in a Modal (for use on a plain screen). Leave off when already inside a Modal. */
  asModal?: boolean;
};

const OPEN_MS = 400;
const CLOSE_MS = 300;
const RESIZE_MS = 320;
const MAX_W = 560;

/**
 * One bottom sheet for the whole app. It rises from the bottom edge and the backdrop fades in with it.
 * When its content changes (a new step, a different sheet) the sheet grows or shrinks to fit instead of snapping.
 * It stays mounted until the close animation ends.
 */
export const RaiseSheet = memo(function RaiseSheet({ visible, onClose, children, asModal = false }: Props) {
  const insets = useSafeAreaInsets();
  const { kb, fullHeight } = useKeyboardInset();
  const [mounted, setMounted] = useState(visible);
  const p = useSharedValue(0);
  const h = useSharedValue(0);
  const measured = useRef(false);
  const safeTop = useSafeTop();
  // Never taller than the room under the status bar, so a tall sheet cannot ride up behind the clock.
  const room = fullHeight - kb;
  const maxH = Math.max(320, Math.min(Math.round(room * 0.9), room - safeTop));

  useEffect(() => {
    if (visible) {
      setMounted(true);
      p.value = withTiming(1, { duration: OPEN_MS, easing: easings.swell });
    } else {
      p.value = withTiming(0, { duration: CLOSE_MS, easing: easings.wipe }, (done) => {
        if (done) scheduleOnRN(setMounted, false);
      });
    }
  }, [visible, p]);

  useEffect(() => {
    if (!mounted) {
      measured.current = false;
      h.value = 0;
    }
  }, [mounted, h]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: p.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    height: h.value,
    transform: [{ translateY: (1 - p.value) * (h.value + 48) }],
  }));

  if (!mounted) return null;

  const overlay = (
    <View style={[styles.wrap, { paddingBottom: kb }]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]} />
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      <Animated.View style={[styles.sheet, sheetStyle]}>
        <View
          style={[styles.inner, { maxHeight: maxH, paddingBottom: Math.max(insets.bottom, 16) }]}
          onLayout={(e) => {
            const target = Math.min(e.nativeEvent.layout.height, maxH);
            if (!measured.current) {
              measured.current = true;
              h.value = target;
            } else {
              h.value = withTiming(target, { duration: RESIZE_MS, easing: easings.swell });
            }
          }}
        >
          <View style={styles.handle} />
          {children}
        </View>
      </Animated.View>
    </View>
  );

  if (!asModal) return <View style={StyleSheet.absoluteFill}>{overlay}</View>;
  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      {overlay}
    </Modal>
  );
});

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: 'rgba(10, 10, 16, 0.55)' },
  sheet: {
    width: '100%',
    maxWidth: MAX_W,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  inner: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: 20, paddingTop: 10 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: 14 },
});
