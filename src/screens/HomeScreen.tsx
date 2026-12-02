import { memo, useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { Image } from 'expo-image';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { HomeHeader } from '../components/home/HomeHeader';
import { GlassTabBar, TABS, TAB_BAR_GAP, TAB_BAR_HEIGHT, type TabKey } from '../components/nav/GlassTabBar';
import { PillButton } from '../components/ui/PillButton';

const BACKDROP = require('../../assets/images/onboarding/ob4_cans.jpg');

/** Home shell: header on top, content in the middle, floating glass tab bar below. */
export const HomeScreen = memo(function HomeScreen() {
  const insets = useSafeAreaInsets();
  const setStage = useAppStore((s) => s.setStage);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const [tab, setTab] = useState<TabKey>('home');
  // Android needs to know which view sits behind the glass so it can blur it.
  const blurTarget = useRef<ComponentRef<typeof View>>(null);

  const onSignOut = useCallback(() => {
    signOut();
    setStage('auth');
  }, [signOut, setStage]);

  const bottomRoom = Math.max(insets.bottom, TAB_BAR_GAP) + TAB_BAR_HEIGHT + 24;
  const label = TABS.find((t) => t.key === tab)?.label ?? '';

  return (
    <View style={styles.root}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <Image source={BACKDROP} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
        <View pointerEvents="none" style={styles.dim} />

        <HomeHeader name={user?.name ?? ''} onAvatar={() => setTab('profile')} />

        {/* Content scrolls under the tab bar, which is what makes the glass show. */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingBottom: bottomRoom }]}
          showsVerticalScrollIndicator={false}
        >
          {tab === 'home' && (
            <>
              <Text style={styles.title}>Welcome home</Text>
              <Text style={styles.body}>Your Pepsi space is getting ready. More lands here soon.</Text>
            </>
          )}
          {tab === 'profile' && (
            <>
              <Text style={styles.title}>{user?.name ?? 'Profile'}</Text>
              <Text style={styles.body}>{user?.email}</Text>
              <View style={styles.signOut}>
                <PillButton label="Sign out" color="white" textColor="black" onPress={onSignOut} />
              </View>
            </>
          )}
          {tab !== 'home' && tab !== 'profile' && (
            <>
              <Text style={styles.title}>{label}</Text>
              <Text style={styles.body}>Coming soon.</Text>
            </>
          )}
        </ScrollView>
      </BlurTargetView>

      {/* Outside the blur target so it never tries to blur itself. */}
      <GlassTabBar active={tab} onChange={setTab} blurTarget={blurTarget} />
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: colors.black, opacity: 0.4 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 32, gap: 10 },
  title: { fontFamily: fonts.display, fontSize: 38, lineHeight: 42, color: colors.white, includeFontPadding: false },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.white, opacity: 0.75 },
  signOut: { marginTop: 24 },
});
