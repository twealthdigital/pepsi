import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { Logo } from '../ui/Logo';
import { BagButton } from '../home/BagButton';

export const DROP_HEADER_H = 62;

type Props = { progress: SharedValue<number>; topPad: number; bagCount: number; onBag: () => void };

/** Slim fixed header (logo and bag). It slides down from the top edge when `progress` goes to 1. */
export const DropHeader = memo(function DropHeader({ progress, topPad, bagCount, onBag }: Props) {
  const total = DROP_HEADER_H + topPad;
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.value * 3),
    transform: [{ translateY: -(1 - progress.value) * (total + 12) }],
  }));

  return (
    <Animated.View pointerEvents="box-none" style={[styles.wrap, { height: total, paddingTop: topPad }, style]}>
      <View style={styles.row}>
        <Logo size={38} variant="full" />
        <BagButton count={bagCount} onPress={onBag} />
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    shadowColor: colors.black,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  row: { flex: 1, width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
