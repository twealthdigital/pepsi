import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';
import { Icon } from './Icon';

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  /** 0..1 progress of the page being pulled off after sign in. Nudges the arrow along with it. */
  slide?: SharedValue<number>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Full width Pepsi blue button. Label centered, white arrow chip on the right, soft blue glow. */
export const AuthButton = memo(function AuthButton({ label, onPress, loading = false, slide }: Props) {
  const s = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const nudge = useAnimatedStyle(() => ({ transform: [{ translateX: slide ? Math.min(1, slide.value / 0.35) * 6 : 0 }] }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={loading}
      onPress={loading ? undefined : onPress}
      onPressIn={() => {
        s.value = withSpring(0.97, springs.press);
      }}
      onPressOut={() => {
        s.value = withSpring(1, springs.press);
      }}
      style={[styles.button, press]}
    >
      <Text style={styles.label}>{label}</Text>
      <Animated.View style={[styles.chip, nudge]}>
        {loading ? <ActivityIndicator size="small" color={colors.blue} /> : <Icon name="chevronRight" size={20} color={colors.blue} strokeWidth={2.8} />}
      </Animated.View>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  button: {
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.blue,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  label: { fontFamily: fonts.bodyStrong, fontSize: 17, letterSpacing: 0.2, color: colors.white, includeFontPadding: false },
  chip: {
    position: 'absolute',
    right: 9,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
