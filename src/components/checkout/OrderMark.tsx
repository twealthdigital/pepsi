import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { springs } from '../../theme/motion';
import { Icon } from '../ui/Icon';

/** A spinning ring while the order is being confirmed. When `ready` flips on, the ring fades and the check pops in. */
export const OrderMark = memo(function OrderMark({ ready }: { ready: boolean }) {
  const spin = useSharedValue(0);
  const pop = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(withTiming(360, { duration: 900, easing: Easing.linear }), -1, false);
  }, [spin]);
  useEffect(() => {
    pop.value = ready ? withSpring(1, springs.pop) : 0;
  }, [ready, pop]);

  const ring = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - pop.value * 3),
    transform: [{ rotate: `${spin.value}deg` }],
  }));
  const badge = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.value * 2.5),
    transform: [{ scale: pop.value }],
  }));

  return (
    <View style={styles.box}>
      <Animated.View style={[styles.ring, ring]} />
      <Animated.View style={[styles.badge, badge]}>
        <Icon name="check" size={38} color={colors.white} strokeWidth={3} />
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  box: { width: 88, height: 88, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 80, height: 80, borderRadius: 40, borderWidth: 6, borderColor: colors.ice, borderTopColor: colors.blue },
  badge: { position: 'absolute', width: 88, height: 88, borderRadius: 44, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
});
