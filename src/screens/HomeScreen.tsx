import { memo, useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { getBagCount, getBagSubtotal, useBagStore } from '../store/bagStore';
import {
  COLD_DRINKS,
  DRINK_CATEGORIES,
  EXPLORE_MOMENTS,
  REWARD_PERKS,
  type DrinkCategory,
  type HeroDrop,
} from '../content/home';
import { HomeHeader, HEADER_ROW } from '../components/home/HomeHeader';
import { HeroBanner } from '../components/home/HeroBanner';
import { DrinkCard } from '../components/home/DrinkCard';
import { BagSheet } from '../components/home/BagSheet';
import { GlassTabBar, TAB_BAR_GAP, TAB_BAR_HEIGHT, type TabKey } from '../components/nav/GlassTabBar';
import { PillButton } from '../components/ui/PillButton';
import { Icon } from '../components/ui/Icon';

/**
 * Home shell:
 * - New sleek frosted HomeHeader pinned over the top
 * - Dynamic animated HeroBanner with kinetic waves, rising fizz, and tap-to-pop can
 * - Chilled catalog with search, category tabs, and quick-add steppers
 * - Floating frosted GlassTabBar preserved intact at the bottom
 */
export const HomeScreen = memo(function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const setStage = useAppStore((s) => s.setStage);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  const items = useBagStore((s) => s.items);
  const popsCount = useBagStore((s) => s.popsCount);
  const addItem = useBagStore((s) => s.addItem);
  const removeItem = useBagStore((s) => s.removeItem);
  const popBurst = useBagStore((s) => s.popBurst);

  const [tab, setTab] = useState<TabKey>('home');
  const [category, setCategory] = useState<DrinkCategory>('All');
  const [query, setQuery] = useState('');
  const [bagOpen, setBagOpen] = useState(false);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  // Android needs to know which view sits behind the glass so it can blur it.
  const blurTarget = useRef<ComponentRef<typeof View>>(null);

  const bagCount = useMemo(() => getBagCount(items), [items]);
  const bagSubtotal = useMemo(() => getBagSubtotal(items), [items]);

  const filteredDrinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLD_DRINKS.filter((d) => {
      const catOk = category === 'All' || d.category === category;
      const queryOk = !q || d.name.toLowerCase().includes(q) || d.subtitle.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [category, query]);

  const handleGrabHeroDrop = useCallback(
    (drop: HeroDrop) => {
      addItem(drop.drinkId);
    },
    [addItem],
  );

  const onSignOut = useCallback(() => {
    signOut();
    setStage('auth');
  }, [signOut, setStage]);

  const bottomRoom = Math.max(insets.bottom, TAB_BAR_GAP) + TAB_BAR_HEIGHT + 28;
  const headerTopPad = Math.max(insets.top, Platform.OS === 'web' ? 16 : 0) + HEADER_ROW + 28;

  // Responsive card width for 2 columns on mobile, 3 columns on tablet/desktop
  const maxContainer = Math.min(width, 1120);
  const gridGap = 14;
  const cols = width >= 860 ? 3 : 2;
  const cardWidth = Math.floor((maxContainer - 40 - gridGap * (cols - 1)) / cols);

  return (
    <View style={styles.root}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <Animated.ScrollView
          style={styles.scroll}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: bottomRoom }}
          showsVerticalScrollIndicator={false}
        >
          {tab === 'home' && (
            <>
              <HeroBanner onGrabDrop={handleGrabHeroDrop} onPopBurst={popBurst} />

              <View style={styles.storeSection}>
                {/* Search + Filter Bar */}
                <View style={styles.searchRow}>
                  <View style={styles.searchBox}>
                    <Icon name="search" size={17} color="rgba(255,255,255,0.6)" strokeWidth={2.2} />
                    <TextInput
                      value={query}
                      onChangeText={setQuery}
                      placeholder="Search cold flavors, packs..."
                      placeholderTextColor="rgba(255,255,255,0.45)"
                      style={styles.searchInput}
                    />
                    {query.length > 0 && (
                      <Pressable onPress={() => setQuery('')} hitSlop={8}>
                        <Icon name="close" size={16} color="rgba(255,255,255,0.7)" strokeWidth={2.2} />
                      </Pressable>
                    )}
                  </View>

                  {bagCount > 0 && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setBagOpen(true)}
                      style={styles.bagPillBtn}
                    >
                      <Icon name="bag" size={16} color={colors.white} strokeWidth={2.2} />
                      <Text style={styles.bagPillText}>
                        {bagCount} · ${bagSubtotal.toFixed(2)}
                      </Text>
                    </Pressable>
                  )}
                </View>

                {/* Category Filter Tabs */}
                <View style={styles.catRow}>
                  {DRINK_CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <Pressable
                        key={cat}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        onPress={() => {
                          Haptics.selectionAsync().catch(() => {});
                          setCategory(cat);
                        }}
                        style={[styles.catBtn, active && styles.catBtnActive]}
                      >
                        <Text style={[styles.catLabel, active && styles.catLabelActive]} numberOfLines={1}>
                          {cat}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Section Header */}
                <View style={styles.sectionHead}>
                  <View>
                    <Text style={styles.sectionEyebrow}>CHILL VAULT</Text>
                    <Text style={styles.sectionTitle}>Popular Cold Drops</Text>
                  </View>
                  <Text style={styles.popCounter}>{popsCount} pops today</Text>
                </View>

                {/* Drink Grid */}
                {filteredDrinks.length === 0 ? (
                  <View style={styles.emptySearch}>
                    <Text style={styles.emptySearchText}>No cold drinks match "{query}".</Text>
                    <Pressable onPress={() => { setQuery(''); setCategory('All'); }}>
                      <Text style={styles.resetLink}>Reset filters</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={[styles.grid, { gap: gridGap }]}>
                    {filteredDrinks.map((drink) => (
                      <DrinkCard
                        key={drink.id}
                        drink={drink}
                        qty={items[drink.id] ?? 0}
                        width={cardWidth}
                        onAdd={addItem}
                        onRemove={removeItem}
                      />
                    ))}
                  </View>
                )}

                {/* Bottom Vibrant Rewards Banner */}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setTab('rewards')}
                  style={({ pressed }) => [styles.promoBanner, pressed && { opacity: 0.92 }]}
                >
                  <View style={styles.promoCopy}>
                    <Text style={styles.promoEyebrow}>PEPSI DROP CLUB</Text>
                    <Text style={styles.promoTitle}>Pop cans. Stack cold rewards.</Text>
                    <Text style={styles.promoSub}>Every cold drop adds Pop Points toward free 6-packs.</Text>
                  </View>
                  <View style={styles.promoArrow}>
                    <Icon name="chevronRight" size={20} color={colors.white} strokeWidth={2.5} />
                  </View>
                </Pressable>
              </View>
            </>
          )}

          {tab === 'explore' && (
            <View style={[styles.subPage, { paddingTop: headerTopPad }]}>
              <Text style={styles.subEyebrow}>OUT & ABOUT</Text>
              <Text style={styles.subTitle}>Explore Cold Drops</Text>
              <Text style={styles.subBody}>Pop-up chill vans and late-night pour sessions happening near you.</Text>

              <View style={styles.momentStack}>
                {EXPLORE_MOMENTS.map((m) => (
                  <View key={m.id} style={styles.momentCard}>
                    <Image source={m.image} style={styles.momentImg} contentFit="cover" />
                    <View style={styles.momentBody}>
                      <Text style={[styles.momentKicker, { color: m.accent === colors.red ? '#FF6B74' : '#60A5FA' }]}>
                        {m.kicker}
                      </Text>
                      <Text style={styles.momentTitle}>{m.title}</Text>
                      <Text style={styles.momentDesc}>{m.body}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {tab === 'rewards' && (
            <View style={[styles.subPage, { paddingTop: headerTopPad }]}>
              <Text style={styles.subEyebrow}>POP POINTS</Text>
              <Text style={styles.subTitle}>{120 + popsCount * 25} pts</Text>
              <Text style={styles.subBody}>Tap the hero can or grab chilled drops on Home to climb faster.</Text>

              <View style={styles.perkStack}>
                {REWARD_PERKS.map((perk) => (
                  <View key={perk.id} style={styles.perkCard}>
                    <View style={styles.perkInfo}>
                      <Text style={styles.perkTitle}>{perk.title}</Text>
                      <Text style={styles.perkDetail}>{perk.detail}</Text>
                    </View>
                    <Text style={styles.perkCost}>{perk.cost} pts</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {tab === 'profile' && (
            <View style={[styles.subPage, { paddingTop: headerTopPad }]}>
              <Text style={styles.subEyebrow}>MEMBER</Text>
              <Text style={styles.subTitle}>{user?.name ?? 'Pepsi Fan'}</Text>
              <Text style={styles.subBody}>{user?.email ?? 'Signed in locally'}</Text>

              <View style={styles.profileStats}>
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>{popsCount}</Text>
                  <Text style={styles.statLbl}>Cans Popped</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>{bagCount}</Text>
                  <Text style={styles.statLbl}>In Cold Bag</Text>
                </View>
              </View>

              <View style={styles.signOut}>
                <PillButton label="Sign out" color="white" textColor="black" onPress={onSignOut} />
              </View>
            </View>
          )}
        </Animated.ScrollView>

        <HomeHeader
          name={user?.name ?? ''}
          bagCount={bagCount}
          scrollY={scrollY}
          onBag={() => setBagOpen(true)}
          onAvatar={() => setTab('profile')}
        />
      </BlurTargetView>

      {/* Outside the blur target so it never tries to blur itself. */}
      <GlassTabBar active={tab} onChange={setTab} blurTarget={blurTarget} />

      <BagSheet visible={bagOpen} onClose={() => setBagOpen(false)} />
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#060914',
  },
  scroll: {
    flex: 1,
  },
  storeSection: {
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#101526',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.white,
    paddingVertical: 0,
  },
  bagPillBtn: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: colors.red,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bagPillText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 13,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  catRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  catBtn: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#101526',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catBtnActive: {
    backgroundColor: colors.blue,
    borderColor: '#3B82F6',
  },
  catLabel: {
    fontFamily: fonts.bodyStrong,
    fontSize: 13,
    color: 'rgba(255,255,255,0.72)',
  },
  catLabelActive: {
    color: colors.white,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionEyebrow: {
    fontFamily: fonts.bodyStrong,
    fontSize: 11,
    letterSpacing: 1.8,
    color: '#60A5FA',
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.white,
    includeFontPadding: false,
    marginTop: 2,
  },
  popCounter: {
    fontFamily: fonts.bodyStrong,
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    fontVariant: ['tabular-nums'],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptySearch: {
    paddingVertical: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptySearchText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  resetLink: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
    color: '#60A5FA',
  },
  promoBanner: {
    marginTop: 6,
    borderRadius: 24,
    padding: 20,
    backgroundColor: colors.red,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  promoCopy: {
    flex: 1,
    gap: 4,
  },
  promoEyebrow: {
    fontFamily: fonts.bodyStrong,
    fontSize: 11,
    letterSpacing: 1.6,
    color: 'rgba(255,255,255,0.85)',
  },
  promoTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.white,
    includeFontPadding: false,
  },
  promoSub: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
  },
  promoArrow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(10, 10, 16, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subPage: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    gap: 10,
  },
  subEyebrow: {
    fontFamily: fonts.bodyStrong,
    fontSize: 11,
    letterSpacing: 2,
    color: '#60A5FA',
  },
  subTitle: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 40,
    color: colors.white,
    includeFontPadding: false,
  },
  subBody: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.74)',
    marginBottom: 8,
  },
  momentStack: {
    gap: 16,
  },
  momentCard: {
    borderRadius: 24,
    backgroundColor: '#101526',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  momentImg: {
    width: '100%',
    height: 180,
  },
  momentBody: {
    padding: 18,
    gap: 4,
  },
  momentKicker: {
    fontFamily: fonts.bodyStrong,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  momentTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.white,
  },
  momentDesc: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.74)',
  },
  perkStack: {
    gap: 12,
  },
  perkCard: {
    borderRadius: 20,
    backgroundColor: '#101526',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  perkInfo: {
    flex: 1,
    gap: 3,
  },
  perkTitle: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.white,
  },
  perkDetail: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: 'rgba(255,255,255,0.68)',
  },
  perkCost: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: '#60A5FA',
    fontVariant: ['tabular-nums'],
  },
  profileStats: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: '#101526',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 18,
    gap: 4,
  },
  statVal: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: 'rgba(255,255,255,0.68)',
  },
  signOut: {
    marginTop: 20,
    alignSelf: 'flex-start',
  },
});
