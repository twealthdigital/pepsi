import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';
import type { ColdDrink } from '../../content/home';
import { Icon } from '../ui/Icon';

type Props = {
  drink: ColdDrink;
  qty: number;
  width: number;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
};

/** Crisp custom vector Pepsi aluminum can illustration for flavors without photo assets. */
const VectorCan = memo(function VectorCan({ tint, accent, label }: { tint: string; accent: string; label: string }) {
  return (
    <View style={[styles.vectorWrap, { backgroundColor: tint }]}>
      <Svg width={78} height={116} viewBox="0 0 80 120">
        {/* Can rim */}
        <Rect x={18} y={6} width={44} height={8} rx={4} fill="#D1D5DB" />
        {/* Can body */}
        <Rect x={14} y={12} width={52} height={96} rx={12} fill="#111827" stroke="rgba(255,255,255,0.28)" strokeWidth={1.5} />
        <Rect x={16} y={14} width={48} height={92} rx={10} fill={tint} />
        {/* Highlight stripe */}
        <Rect x={22} y={16} width={7} height={88} rx={3.5} fill="rgba(255,255,255,0.18)" />
        {/* Pepsi-inspired globe */}
        <Circle cx={40} cy={54} r={17} fill={colors.white} />
        <Path d="M25 50 C 33 44, 47 60, 55 48 A 16 16 0 0 0 25 50 Z" fill={accent} />
        <Path d="M25 58 C 33 64, 47 48, 55 60 A 16 16 0 0 1 25 58 Z" fill={colors.blue} />
        {/* Condensation droplets */}
        <Circle cx={28} cy={30} r={2} fill="rgba(255,255,255,0.55)" />
        <Circle cx={54} cy={36} r={1.6} fill="rgba(255,255,255,0.45)" />
        <Circle cx={51} cy={82} r={2.2} fill="rgba(255,255,255,0.5)" />
        <Circle cx={29} cy={88} r={1.5} fill="rgba(255,255,255,0.45)" />
        {/* Bottom rim */}
        <Rect x={18} y={106} width={44} height={6} rx={3} fill="#9CA3AF" />
      </Svg>
      <Text style={styles.vectorCanLabel}>{label}</Text>
    </View>
  );
});

export const DrinkCard = memo(function DrinkCard({ drink, qty, width, onAdd, onRemove }: Props) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.card, { width }, animStyle]}>
      <View style={[styles.mediaBox, { backgroundColor: drink.tint }]}>
        {drink.image ? (
          <Image source={drink.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} />
        ) : (
          <VectorCan tint={drink.tint} accent={drink.accent} label={drink.canLabel} />
        )}
        <View pointerEvents="none" style={styles.mediaScrim} />
        <Text style={styles.metaOverlay}>
          {drink.temp} · {drink.size}
        </Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {drink.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {drink.subtitle}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.price}>${drink.price.toFixed(2)}</Text>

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
              style={[styles.addBtn, { backgroundColor: drink.accent }]}
            >
              <Icon name="plus" size={16} color={colors.white} strokeWidth={2.6} />
            </Pressable>
          ) : (
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove one ${drink.name}`}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  onRemove(drink.id);
                }}
                style={styles.stepBtn}
              >
                <Icon name="minus" size={14} color={colors.white} strokeWidth={2.5} />
              </Pressable>
              <Text style={styles.qtyText}>{qty}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Add one more ${drink.name}`}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  onAdd(drink.id);
                }}
                style={[styles.stepBtn, { backgroundColor: drink.accent }]}
              >
                <Icon name="plus" size={14} color={colors.white} strokeWidth={2.5} />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    backgroundColor: '#101526',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  mediaBox: {
    height: 152,
    width: '100%',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  mediaScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(6, 9, 20, 0.25)',
  },
  vectorWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vectorCanLabel: {
    position: 'absolute',
    top: 10,
    left: 12,
    fontFamily: fonts.bodyStrong,
    fontSize: 10,
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.72)',
  },
  metaOverlay: {
    fontFamily: fonts.bodyStrong,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.white,
    paddingHorizontal: 12,
    paddingBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.65)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  info: {
    padding: 12,
    gap: 4,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.white,
    includeFontPadding: false,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: 'rgba(255,255,255,0.66)',
  },
  bottomRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  price: {
    fontFamily: fonts.bodyStrong,
    fontSize: 15,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    padding: 3,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 13,
    color: colors.white,
    minWidth: 18,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
