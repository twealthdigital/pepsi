import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { colors } from '../../theme/colors';
import { HANDOFF, LOOSE, makeFoam, type FoamSpec, type LooseSpec } from '../../content/handoff';
import { Logo } from '../ui/Logo';

type Props = {
  /** The sheet is fully white. Safe to swap the stage to home underneath. */
  onCovered: () => void;
  /** The wave has cleared the screen. */
  onDone: () => void;
};

const Foam = memo(function Foam({ spec, wave, height }: { spec: FoamSpec; wave: SharedValue<number>; height: number }) {
  const style = useAnimatedStyle(() => ({
    opacity: wave.value > 0 ? 1 : 0,
    transform: [{ translateY: -Math.sin(Math.PI * wave.value) * spec.amp }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.foam,
        {
          width: spec.size,
          height: spec.size,
          borderRadius: spec.size / 2,
          left: spec.x - spec.size / 2,
          top: height + spec.drop - spec.size / 2,
        },
        style,
      ]}
    />
  );
});

const COLOR = { white: colors.white, red: colors.red, blue: colors.blue } as const;

const Loose = memo(function Loose({ spec, wave, width, height }: { spec: LooseSpec; wave: SharedValue<number>; width: number; height: number }) {
  const { size, wobble, start } = spec;
  const style = useAnimatedStyle(() => {
    const p = interpolate(wave.value, [start, Math.min(1, start + 0.62)], [0, 1], 'clamp');
    return {
      opacity: p > 0 && p < 1 ? 1 : 0,
      transform: [
        { translateY: interpolate(p, [0, 1], [height + size, -size * 2]) },
        { translateX: Math.sin(p * 9 + spec.id) * wobble },
        { scale: interpolate(p, [0, 0.08], [0, 1], 'clamp') },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.loose,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          left: spec.x * width - size / 2,
          backgroundColor: COLOR[spec.color],
        },
        style,
      ]}
    />
  );
});

/**
 * Covers the auth page in white, lets the logo breathe, then a wall of bubbles climbs from the bottom and
 * carries the white sheet off the top. Home is already lying underneath, so it is revealed in place, not slid in.
 */
export const BubbleHandoff = memo(function BubbleHandoff({ onCovered, onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const foam = useMemo(() => makeFoam(width), [width]);
  const logoSize = Math.min(150, width * 0.38);
  const halo = logoSize * 1.55;

  const cover = useSharedValue(0);
  const wave = useSharedValue(0);
  const breath = useSharedValue(0);

  useEffect(() => {
    cover.value = withTiming(1, { duration: HANDOFF.fade, easing: Easing.out(Easing.cubic) }, (finished) => {
      if (finished) scheduleOnRN(onCovered);
    });
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: HANDOFF.breath, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: HANDOFF.breath, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
    wave.value = withDelay(
      HANDOFF.fade + HANDOFF.hold,
      withTiming(1, { duration: HANDOFF.wave, easing: Easing.bezier(0.45, 0, 0.2, 1) }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );
    const tick = setTimeout(
      () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}),
      HANDOFF.fade + HANDOFF.hold,
    );
    return () => clearTimeout(tick);
  }, [cover, wave, breath, onCovered, onDone]);

  // The white sheet and everything on it rides up with the wave. The sheet is a little taller than the screen.
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: -wave.value * (height + HANDOFF.edge) }],
  }));
  const whiteStyle = useAnimatedStyle(() => ({ opacity: cover.value }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: cover.value * (0.5 + 0.5 * breath.value),
    transform: [{ scale: 0.82 + 0.3 * breath.value }],
  }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: cover.value * (0.86 + 0.14 * breath.value),
    transform: [{ scale: 0.94 + 0.14 * breath.value }],
  }));

  return (
    <View style={styles.root} pointerEvents="auto">
      <Animated.View pointerEvents="none" style={[styles.sheet, sheet]}>
        <Animated.View style={[styles.white, whiteStyle]} />
        <View style={styles.center}>
          <Animated.View style={[styles.halo, { width: halo, height: halo, borderRadius: halo / 2 }, haloStyle]} />
          <Animated.View style={logoStyle}>
            <Logo size={logoSize} />
          </Animated.View>
        </View>
        {foam.map((f) => (
          <Foam key={f.id} spec={f} wave={wave} height={height} />
        ))}
      </Animated.View>

      {LOOSE.map((b) => (
        <Loose key={b.id} spec={b} wave={wave} width={width} height={height} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  sheet: { ...StyleSheet.absoluteFill, overflow: 'visible' },
  white: { ...StyleSheet.absoluteFill, backgroundColor: colors.white },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', backgroundColor: colors.ice },
  foam: {
    position: 'absolute',
    backgroundColor: colors.white,
    shadowColor: colors.blue,
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  loose: { position: 'absolute', top: 0 },
});
