import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppStore } from '../store/appStore';
import { Logo } from '../components/ui/Logo';
import { PillButton } from '../components/ui/PillButton';

/** Placeholder home. The real feed lands here later. */
export const HomeScreen = memo(function HomeScreen() {
  const insets = useSafeAreaInsets();
  const setStage = useAppStore((s) => s.setStage);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16) + 16 }]}>
      <Logo size={56} />
      <View style={styles.center}>
        <Text style={styles.title}>Welcome home</Text>
        <Text style={styles.body}>Your Pepsi space is getting ready. More lands here soon.</Text>
      </View>
      <PillButton label="Sign out" color="white" textColor="black" onPress={() => setStage('auth')} />
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black, paddingHorizontal: 24 },
  center: { flex: 1, justifyContent: 'center', gap: 10 },
  title: { fontFamily: fonts.display, fontSize: 38, lineHeight: 42, color: colors.white, includeFontPadding: false },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.white, opacity: 0.7 },
});
