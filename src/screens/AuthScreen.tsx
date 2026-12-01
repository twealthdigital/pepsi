import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppStore } from '../store/appStore';
import { useOnboardingStore } from '../store/onboardingStore';
import { PillButton } from '../components/ui/PillButton';

/** Placeholder for the next roadmap step. Replay button helps while iterating. */
export const AuthScreen = memo(function AuthScreen() {
  const setStage = useAppStore((s) => s.setStage);
  const reset = useOnboardingStore((s) => s.reset);

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Auth is next</Text>
      <Text style={styles.body}>Sign in and sign up land here in the next drop.</Text>
      <PillButton
        label="Replay intro"
        color="blue"
        onPress={() => {
          reset();
          setStage('loading');
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white, padding: 24, justifyContent: 'center', gap: 16 },
  title: { fontFamily: fonts.display, fontSize: 40, color: colors.blue },
  body: { fontFamily: fonts.body, fontSize: 16, color: colors.black, marginBottom: 12 },
});
