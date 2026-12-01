import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { colors, type ColorName } from '../../theme/colors';

type Props = {
  count: number;
  scrollX: SharedValue<number>;
  pageWidth: number;
  active?: ColorName;
  idle?: ColorName;
};

const Pill = memo(function Pill({
  i,
  scrollX,
  pageWidth,
  active,
  idle,
}: { i: number } & Required<Omit<Props, 'count'>>) {
  const style = useAnimatedStyle(() => {
    const page = scrollX.value / pageWidth;
    const range = [i - 1, i, i + 1];
    return {
      width: interpolate(page, range, [10, 36, 10], 'clamp'),
      backgroundColor: interpolateColor(page, range, [colors[idle], colors[active], colors[idle]]),
    };
  });
  return <Animated.View style={[styles.pill, style]} />;
});

/** Pills stretch and recolor in sync with the pager scroll. No JS thread work. */
export const PaginationPills = memo(function PaginationPills({
  count,
  scrollX,
  pageWidth,
  active = 'red',
  idle = 'ice',
}: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: count }, (_, i) => (
        <Pill key={i} i={i} scrollX={scrollX} pageWidth={pageWidth} active={active} idle={idle} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pill: { height: 10, borderRadius: 5 },
});
