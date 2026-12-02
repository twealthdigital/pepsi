import { memo, useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { springs } from '../../theme/motion';
import { Icon, type IconName } from '../ui/Icon';

export type TabKey = 'home' | 'explore' | 'rewards' | 'profile';

export const TABS: readonly { key: TabKey; label: string; icon: IconName }[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'explore', label: 'Explore', icon: 'compass' },
  { key: 'rewards', label: 'Rewards', icon: 'gift' },
  { key: 'profile', label: 'Profile', icon: 'user' },
];

// The one place in the app that uses alpha, because frosted glass needs it. Everything else stays solid.
const GLASS = {
  tint: 'rgba(255,255,255,0.10)',
  border: 'rgba(255,255,255,0.28)',
  pill: 'rgba(255,255,255,0.22)',
} as const;

export const TAB_BAR_HEIGHT = 68;
export const TAB_BAR_GAP = 12;
const PAD = 6;

type Props = {
  active: TabKey;
  onChange: (tab: TabKey) => void;
  /** Android only: the BlurTargetView that holds everything behind the bar. */
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
};

/** Stand alone floating tab bar. Lifts off the bottom edge, frosted glass, sliding pill under the active tab. */
export const GlassTabBar = memo(function GlassTabBar({ active, onChange, blurTarget }: Props) {
  const insets = useSafeAreaInsets();
  const [innerW, setInnerW] = useState(0);
  const index = Math.max(0, TABS.findIndex((t) => t.key === active));
  const slot = Math.max(0, innerW - PAD * 2) / TABS.length;

  const x = useSharedValue(0);
  const placed = useRef(false);
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  // Jump into place on first measure, spring from then on.
  useEffect(() => {
    if (innerW === 0) return;
    const target = index * slot;
    if (!placed.current) {
      x.value = target;
      placed.current = true;
    } else {
      x.value = withSpring(target, springs.soft);
    }
  }, [innerW, index, slot, x]);

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, TAB_BAR_GAP) }]}>
      <View style={styles.shadow}>
        <View style={styles.glass}>
          <BlurView
            intensity={Platform.OS === 'android' ? 60 : 45}
            tint="dark"
            blurMethod="dimezisBlurView"
            blurTarget={blurTarget}
            style={StyleSheet.absoluteFill}
          />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: GLASS.tint }]} />
          <View style={styles.row} onLayout={(e) => setInnerW(e.nativeEvent.layout.width)}>
            {innerW > 0 && <Animated.View pointerEvents="none" style={[styles.pill, { width: slot }, pillStyle]} />}
            {TABS.map((t) => {
              const on = t.key === active;
              return (
                <Pressable
                  key={t.key}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={t.label}
                  style={styles.tab}
                  onPress={() => {
                    if (on) return;
                    Haptics.selectionAsync().catch(() => {});
                    onChange(t.key);
                  }}
                >
                  <Icon name={t.icon} size={22} color={colors.white} strokeWidth={on ? 2.4 : 1.8} />
                  <Text style={[styles.label, { opacity: on ? 1 : 0.65 }]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 20, right: 20 },
  // Shadow sits on its own layer because the glass layer clips its children.
  shadow: {
    borderRadius: TAB_BAR_HEIGHT / 2,
    shadowColor: colors.black,
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  glass: {
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: GLASS.border,
  },
  row: { flex: 1, flexDirection: 'row', padding: PAD },
  pill: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: (TAB_BAR_HEIGHT - PAD * 2) / 2,
    backgroundColor: GLASS.pill,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontFamily: fonts.bodyStrong, fontSize: 10.5, letterSpacing: 0.3, color: colors.white, includeFontPadding: false },
});
