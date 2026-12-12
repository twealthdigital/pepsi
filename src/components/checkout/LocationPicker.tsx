import { memo, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { searchPlaces, type Place } from '../../content/checkout';
import { useLocationStore } from '../../store/locationStore';
import { Icon } from '../ui/Icon';
import { MapArt } from './MapArt';

type Props = { onClose: () => void; onConfirm: () => void };

const noRing = Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0, outlineColor: 'transparent' } as object) : null;
const MAP_H = 210;

/** Search, pick, pin and add a landmark. Content only, so it can sit in a sheet or inside checkout. */
export const LocationPicker = memo(function LocationPicker({ onClose, onConfirm }: Props) {
  const saved = useLocationStore((s) => s.place);
  const savedLandmark = useLocationStore((s) => s.landmark);
  const setLocation = useLocationStore((s) => s.setLocation);

  const [step, setStep] = useState<'search' | 'confirm'>('confirm');
  const [query, setQuery] = useState('');
  const [place, setPlace] = useState<Place>(saved);
  const [landmark, setLandmark] = useState(savedLandmark);
  const [locating, setLocating] = useState(false);
  const [mapW, setMapW] = useState(320);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const results = searchPlaces(query);

  const choose = (p: Place) => {
    Haptics.selectionAsync().catch(() => {});
    setPlace(p);
    setStep('confirm');
  };

  // Placeholder for the device location. Swap in expo-location and a reverse lookup later.
  const useCurrent = () => {
    setLocating(true);
    timer.current = setTimeout(() => {
      setLocating(false);
      choose({ id: 'pinned', title: 'Pinned location', area: 'Near you' });
    }, 900);
  };

  const confirm = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setLocation(place, landmark);
    onConfirm();
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Delivery location</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} onPress={onClose} style={styles.closeBtn}>
          <Icon name="close" size={18} color={colors.black} strokeWidth={2.4} />
        </Pressable>
      </View>

      <Animated.View key={step} entering={FadeIn.duration(220)} style={styles.stepWrap}>
      {step === 'search' ? (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <View style={styles.search}>
            <Icon name="search" size={18} color={colors.slate} strokeWidth={2.1} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search street or area"
              placeholderTextColor={colors.slate}
              returnKeyType="search"
              style={[styles.input, noRing]}
            />
            {query.length > 0 && (
              <Pressable accessibilityLabel="Clear search" hitSlop={10} onPress={() => setQuery('')}>
                <Icon name="close" size={16} color={colors.slate} strokeWidth={2.2} />
              </Pressable>
            )}
          </View>

          <Pressable accessibilityRole="button" onPress={useCurrent} disabled={locating} style={styles.current}>
            <View style={styles.currentIcon}>
              {locating ? <ActivityIndicator size="small" color={colors.blue} /> : <Icon name="target" size={18} color={colors.blue} strokeWidth={2.2} />}
            </View>
            <View style={styles.flex}>
              <Text style={styles.currentTitle}>{locating ? 'Finding you…' : 'Use my current location'}</Text>
              <Text style={styles.sub}>Faster delivery, no typing</Text>
            </View>
          </Pressable>

          <Text style={styles.sectionLabel}>{query.trim() ? 'Matches' : 'Suggestions'}</Text>
          {results.length === 0 ? (
            <Text style={styles.none}>No match yet. Try a street, estate or area name.</Text>
          ) : (
            results.map((p) => (
              <Pressable key={p.id} accessibilityRole="button" onPress={() => choose(p)} style={styles.suggest}>
                <View style={styles.pinCircle}>
                  <Icon name="pin" size={16} color={colors.slate} strokeWidth={2} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.suggestTitle} numberOfLines={1}>
                    {p.title}
                  </Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    {p.area}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <View style={styles.map} onLayout={(e) => setMapW(Math.round(e.nativeEvent.layout.width))}>
            <MapArt seed={place.id} width={mapW} height={MAP_H} />
          </View>

          <View style={styles.placeCard}>
            <View style={styles.pinCircleBlue}>
              <Icon name="pin" size={16} color={colors.blue} strokeWidth={2.2} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.suggestTitle} numberOfLines={1}>
                {place.title}
              </Text>
              <Text style={styles.sub} numberOfLines={1}>
                {place.area}
              </Text>
            </View>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setStep('search')}>
              <Text style={styles.change}>Change</Text>
            </Pressable>
          </View>

          <Text style={styles.fieldLabel}>Landmark or note for the rider</Text>
          <TextInput
            value={landmark}
            onChangeText={setLandmark}
            placeholder="Opp. Chicken Republic, blue gate"
            placeholderTextColor={colors.slate}
            maxLength={80}
            style={[styles.note, noRing]}
          />

          <Pressable accessibilityRole="button" onPress={confirm} style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
            <Text style={styles.ctaLabel}>Confirm location</Text>
          </Pressable>
        </ScrollView>
      )}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { flexShrink: 1 },
  flex: { flex: 1 },
  stepWrap: { flexShrink: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontFamily: fonts.display, fontSize: 24, color: colors.black, includeFontPadding: false },
  closeBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  body: { gap: 12, paddingBottom: 8 },
  search: { height: 50, borderRadius: 25, paddingHorizontal: 16, backgroundColor: colors.ice, flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.black, paddingVertical: 0 },
  current: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  currentIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  currentTitle: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.blue },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.slate, marginTop: 1 },
  sectionLabel: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.slate, marginTop: 6 },
  none: { fontFamily: fonts.body, fontSize: 14, color: colors.slate, paddingVertical: 12 },
  suggest: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.line },
  pinCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.ice, alignItems: 'center', justifyContent: 'center' },
  pinCircleBlue: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  suggestTitle: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  map: { height: MAP_H, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.ice },
  placeCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, backgroundColor: colors.ice },
  change: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.blue },
  fieldLabel: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.black, marginTop: 4 },
  note: {
    height: 52,
    borderRadius: 18,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: colors.blue,
    backgroundColor: colors.white,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.black,
  },
  cta: { height: 58, borderRadius: 29, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  ctaLabel: { fontFamily: fonts.bodyStrong, fontSize: 17, color: colors.white },
});
