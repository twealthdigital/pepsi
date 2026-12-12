import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';
import { formatNaira, type ColdDrink } from '../../content/home';
import { Icon } from '../ui/Icon';
import { MediaPlaceholder } from './MediaPlaceholder';

type Props = {
  drink: ColdDrink;
  qty: number;
  width: number;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  /** Opens the full product page. */
  onOpen?: (id: string) => void;
};

export const ProductCard = memo(function ProductCard({ drink, qty, width, onAdd, onRemove, onOpen }: Props) {
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[{ width }, press]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`View ${drink.name}`} onPress={() => onOpen?.(drink.id)} style={[styles.media, { height: Math.round(width * 0.98) }]}>
        {drink.image ? (
          <Image source={drink.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} />
        ) : (
          <MediaPlaceholder tone="light" label="Photo soon" />
        )}
      </Pressable>

      <View style={styles.info}>
        <Pressable accessibilityRole="button" accessibilityLabel={`View ${drink.name}`} onPress={() => onOpen?.(drink.id)}>
          <Text style={styles.name} numberOfLines={1}>
            {drink.name}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {drink.size} · {drink.temp}
          </Text>
        </Pressable>

        <View style={styles.bottom}>
          <Text style={styles.price}>{formatNaira(drink.price)}</Text>

          {qty === 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${drink.name} to bag`}
              onPressIn={() => {
                scale.value = withSpring(0.96, springs.press);
              }}
              onPressOut={() => {
                scale.value = withSpring(1, springs.press);
              }}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                onAdd(drink.id);
              }}
              style={styles.addBtn}
            >
              <Icon name="plus" size={18} color={colors.white} strokeWidth={2.8} />
            </Pressable>
          ) : (
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove one ${drink.name}`}
                hitSlop={6}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  onRemove(drink.id);
                }}
                style={styles.stepBtn}
              >
                <Icon name="minus" size={14} color={colors.black} strokeWidth={2.6} />
              </Pressable>
              <Text style={styles.qty}>{qty}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Add one more ${drink.name}`}
                hitSlop={6}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  onAdd(drink.id);
                }}
                style={[styles.stepBtn, styles.stepPlus]}
              >
                <Icon name="plus" size={14} color={colors.white} strokeWidth={2.6} />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  media: { width: '100%', borderRadius: 22, overflow: 'hidden', backgroundColor: colors.ice },
  info: { paddingTop: 10, gap: 2 },
  name: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  bottom: { marginTop: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontFamily: fonts.bodyStrong, fontSize: 16, color: colors.black, fontVariant: ['tabular-nums'] },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.ice,
    borderRadius: 18,
    padding: 3,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPlus: { backgroundColor: colors.blue },
  qty: {
    fontFamily: fonts.bodyStrong,
    fontSize: 13,
    color: colors.black,
    minWidth: 16,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
