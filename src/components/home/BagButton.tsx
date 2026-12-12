import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';
import { Icon } from '../ui/Icon';

type Props = { count: number; onPress: () => void };

/** Round bag button with a red count badge that pops when the count changes. Used in every header. */
export const BagButton = memo(function BagButton({ count, onPress }: Props) {
  const pop = useSharedValue(1);
  useEffect(() => {
    if (count > 0) pop.value = withSequence(withSpring(1.3, springs.pop), withSpring(1, springs.soft));
  }, [count, pop]);
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open bag with ${count} items`}
      hitSlop={6}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
    >
      <Icon name="bag" size={20} color={colors.black} strokeWidth={2} />
      {count > 0 && (
        <Animated.View style={[styles.badge, badgeStyle]}>
          <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  btn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.95 }] },
  badge: { position: 'absolute', top: 2, right: 2, minWidth: 17, height: 17, paddingHorizontal: 4, borderRadius: 9, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: fonts.bodyStrong, fontSize: 10, color: colors.white, includeFontPadding: false },
});
