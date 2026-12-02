import { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { Logo } from '../ui/Logo';
import { Icon } from '../ui/Icon';

type Props = { name: string; onBell?: () => void; onAvatar?: () => void };

export const HEADER_ROW = 56;
// Web has no real safe area, so phone-sized web views and device frames get a floor that clears the camera cutout.
const WEB_TOP_FLOOR = 56;

/** Top of home: logo and greeting on the left, bell and avatar on the right. Sits on the backdrop, no bar. */
export const HomeHeader = memo(function HomeHeader({ name, onBell, onAvatar }: Props) {
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, Platform.OS === 'web' ? WEB_TOP_FLOOR : 0) + 10;
  const first = name.trim().split(/\s+/)[0] || 'Friend';

  return (
    <View style={[styles.root, { paddingTop: top }]}>
      <View style={styles.left}>
        <Logo size={44} />
        <View>
          <Text style={styles.eyebrow}>WELCOME BACK</Text>
          <Text style={styles.name} numberOfLines={1}>{first}</Text>
        </View>
      </View>
      <View style={styles.right}>
        <Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={onBell} style={styles.bell} hitSlop={6}>
          <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
          <Icon name="bell" size={20} color={colors.white} />
          <View style={styles.dot} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Your profile" onPress={onAvatar} style={styles.avatar} hitSlop={6}>
          <Text style={styles.initial}>{first.charAt(0).toUpperCase()}</Text>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 },
  eyebrow: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 1.2, color: colors.white, opacity: 0.7, includeFontPadding: false },
  name: { fontFamily: fonts.display, fontSize: 22, lineHeight: 26, color: colors.white, includeFontPadding: false, maxWidth: 170 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  dot: { position: 'absolute', top: 11, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: fonts.display, fontSize: 18, color: colors.white, includeFontPadding: false },
});
