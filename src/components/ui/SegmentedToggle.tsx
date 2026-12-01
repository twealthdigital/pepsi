import { memo, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';

type Props<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

const PAD = 4;

/** Two way switch with a sliding ink pill. */
function SegmentedToggleInner<T extends string>({ options, value, onChange }: Props<T>) {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  const segment = (w - PAD * 2) / options.length;
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  useEffect(() => {
    x.value = withSpring(index * segment, springs.soft);
  }, [index, segment, x]);

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={styles.track} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && <Animated.View style={[styles.pill, { width: segment }, pill]} />}
      {options.map((o) => (
        <Pressable
          key={o.value}
          style={styles.item}
          onPress={() => onChange(o.value)}
          accessibilityRole="tab"
          accessibilityState={{ selected: o.value === value }}
        >
          <Text style={[styles.text, { color: o.value === value ? colors.white : colors.black }]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export const SegmentedToggle = memo(SegmentedToggleInner) as typeof SegmentedToggleInner;

const styles = StyleSheet.create({
  track: { height: 48, borderRadius: 24, backgroundColor: colors.ice, padding: PAD, flexDirection: 'row' },
  pill: { position: 'absolute', top: PAD, bottom: PAD, left: PAD, borderRadius: 20, backgroundColor: colors.black },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.display, fontSize: 14, includeFontPadding: false },
});
