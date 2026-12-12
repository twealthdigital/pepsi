import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import type { ColdDrink } from '../../content/home';
import { ProductCard } from './ProductCard';

type Props = {
  list: readonly ColdDrink[];
  items: Record<string, number>;
  width: number;
  gap: number;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onOpen?: (id: string) => void;
};

/**
 * Product grid that filters smoothly. Cards that stay glide to their new spot,
 * cards that leave fade out, cards that arrive fade in with a small stagger.
 */
export const AnimatedGrid = memo(function AnimatedGrid({ list, items, width, gap, onAdd, onRemove, onOpen }: Props) {
  return (
    <Animated.View style={[styles.grid, { gap }]}>
      {list.map((d, i) => (
        <Animated.View
          key={d.id}
          entering={FadeIn.duration(300).delay(Math.min(i, 6) * 40)}
          exiting={FadeOut.duration(160)}
          layout={LinearTransition.duration(340)}
          style={{ width }}
        >
          <ProductCard drink={d} qty={items[d.id] ?? 0} width={width} onAdd={onAdd} onRemove={onRemove} onOpen={onOpen} />
        </Animated.View>
      ))}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
