import { memo, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { Icon } from '../ui/Icon';

/** How long the "tap again" state waits before it quietly resets. */
const CONFIRM_MS = 3000;

type Props = {
  onRemove: () => void;
  /** `full` is a wide button for the order sheet. `chip` is the small one on each order card. */
  variant?: 'full' | 'chip';
};

/** Two taps to remove, so a stray tap never wipes an order. The first tap asks, the second removes. */
export const RemoveOrderButton = memo(function RemoveOrderButton({ onRemove, variant = 'chip' }: Props) {
  const [asking, setAsking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const press = () => {
    if (!asking) {
      Haptics.selectionAsync().catch(() => {});
      setAsking(true);
      timer.current = setTimeout(() => setAsking(false), CONFIRM_MS);
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    onRemove();
  };

  const full = variant === 'full';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={asking ? 'Tap again to remove this order' : 'Remove order'}
      hitSlop={full ? 0 : 8}
      onPress={press}
      style={({ pressed }) => [
        full ? styles.full : styles.chip,
        asking && styles.asking,
        pressed && styles.pressed,
      ]}
    >
      <Icon name="trash" size={full ? 18 : 14} color={asking ? colors.white : colors.red} strokeWidth={2.2} />
      <Text style={[full ? styles.fullText : styles.chipText, asking && styles.askingText]}>
        {asking ? 'Tap again to remove' : full ? 'Remove order' : 'Remove'}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    height: 30,
    paddingHorizontal: 11,
    borderRadius: 15,
    backgroundColor: '#FDECED',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chipText: { fontFamily: fonts.bodyStrong, fontSize: 12, color: colors.red },
  full: {
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FDECED',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  fullText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.red },
  asking: { backgroundColor: colors.red },
  askingText: { color: colors.white },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
});
