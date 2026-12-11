import { memo, useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { getBagCount, useBagStore } from '../store/bagStore';
import {
  COLD_DRINKS,
  PROMO_CRATES,
  PROMO_FAMILY,
  type DrinkCategory,
  type HeroSlide,
  type Promo,
} from '../content/home';
import { HomeTopBar } from '../components/home/HomeTopBar';
import { SearchBar } from '../components/home/SearchBar';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { CategoryChips } from '../components/home/CategoryChips';
import { SectionHead } from '../components/home/SectionHead';
import { ProductCard } from '../components/home/ProductCard';
import { MomentsRow } from '../components/home/MomentsRow';
import { PromoBanner } from '../components/home/PromoBanner';
import { BagSheet } from '../components/home/BagSheet';
import { GlassTabBar, TAB_BAR_GAP, TAB_BAR_HEIGHT, type TabKey } from '../components/nav/GlassTabBar';
import { PillButton } from '../components/ui/PillButton';

const PAGE_PAD = 20;
const GRID_GAP = 14;
const WEB_TOP_FLOOR = 16;

/**
 * Home shell on a white canvas.
 * The root pads the top safe area, so the status bar, notch and camera cutout never sit on top of content.
 * The floating tab bar clears the bottom safe area and the scroll content leaves room for it.
 */
export const HomeScreen = memo(function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const setStage = useAppStore((s) => s.setStage);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  const items = useBagStore((s) => s.items);
  const lastOrderCode = useBagStore((s) => s.lastOrderCode);
  const addItem = useBagStore((s) => s.addItem);
  const removeItem = useBagStore((s) => s.removeItem);

  const [tab, setTab] = useState<TabKey>('home');
  const [category, setCategory] = useState<DrinkCategory>('All');
  const [query, setQuery] = useState('');
  const [bagOpen, setBagOpen] = useState(false);

  // Android needs to know which view sits behind the glass so it can blur it.
  const blurTarget = useRef<ComponentRef<typeof View>>(null);

  const bagCount = useMemo(() => getBagCount(items), [items]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLD_DRINKS.filter((d) => {
      const catOk = category === 'All' || d.category === category;
      const queryOk = !q || d.name.toLowerCase().includes(q) || d.size.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [category, query]);

  const searching = query.trim().length > 0;
  // Home shows a taste of the catalog. Browse and any filter show everything that matches.
  const homeList = searching || category !== 'All' ? matches : matches.slice(0, 4);

  const topPad = Math.max(insets.top, Platform.OS === 'web' ? WEB_TOP_FLOOR : 0);
  const bottomRoom = Math.max(insets.bottom, TAB_BAR_GAP) + TAB_BAR_HEIGHT + 28;

  const cols = width >= 860 ? 3 : 2;
  const contentW = Math.min(width, 1120) - PAGE_PAD * 2;
  const cardW = Math.floor((contentW - GRID_GAP * (cols - 1)) / cols);

  const onHeroCta = useCallback((slide: HeroSlide) => setCategory(slide.category), []);
  const onPromo = useCallback((promo: Promo) => {
    setCategory(promo.category);
    setTab('browse');
  }, []);
  const onSignOut = useCallback(() => {
    signOut();
    setStage('auth');
  }, [signOut, setStage]);

  const grid = (list: typeof matches) =>
    list.length === 0 ? (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Nothing matches that yet.</Text>
        <Pressable
          onPress={() => {
            setQuery('');
            setCategory('All');
          }}
        >
          <Text style={styles.link}>Reset filters</Text>
        </Pressable>
      </View>
    ) : (
      <View style={[styles.grid, { gap: GRID_GAP }]}>
        {list.map((d) => (
          <ProductCard key={d.id} drink={d} qty={items[d.id] ?? 0} width={cardW} onAdd={addItem} onRemove={removeItem} />
        ))}
      </View>
    );

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <BlurTargetView ref={blurTarget} style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={{ paddingBottom: bottomRoom }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.page}>
            {tab === 'home' && (
              <>
                <HomeTopBar bagCount={bagCount} onBag={() => setBagOpen(true)} />
                <SearchBar value={query} onChange={setQuery} />

                {!searching && <HeroCarousel onCta={onHeroCta} />}

                <CategoryChips active={category} onChange={setCategory} inset={PAGE_PAD} />

                <SectionHead
                  title={searching ? 'Results' : 'Pick your Pepsi'}
                  action={searching ? undefined : 'See all'}
                  onAction={() => setTab('browse')}
                />
                {grid(homeList)}

                {!searching && (
                  <>
                    <SectionHead title="Pepsi moments" />
                    <MomentsRow inset={PAGE_PAD} />

                    <SectionHead title="Crates and bulk" />
                    <PromoBanner promo={PROMO_CRATES} onPress={onPromo} />

                    <SectionHead title="Family size" />
                    <PromoBanner promo={PROMO_FAMILY} height={130} onPress={onPromo} />
                  </>
                )}
              </>
            )}

            {tab === 'browse' && (
              <>
                <Text style={styles.pageTitle}>Browse</Text>
                <SearchBar value={query} onChange={setQuery} />
                <CategoryChips active={category} onChange={setCategory} inset={PAGE_PAD} />
                {grid(matches)}
              </>
            )}

            {tab === 'orders' && (
              <>
                <Text style={styles.pageTitle}>Orders</Text>
                {lastOrderCode ? (
                  <View style={styles.card}>
                    <Text style={styles.cardKicker}>LATEST ORDER</Text>
                    <Text style={styles.cardTitle}>{lastOrderCode}</Text>
                    <Text style={styles.cardBody}>Your drinks are chilling at the pickup cooler. Show this code at the counter.</Text>
                  </View>
                ) : (
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>No orders yet</Text>
                    <Text style={styles.cardBody}>Your orders will show up here once you place one.</Text>
                    <View style={styles.cardBtn}>
                      <PillButton label="Browse drinks" color="black" onPress={() => setTab('browse')} />
                    </View>
                  </View>
                )}
              </>
            )}

            {tab === 'account' && (
              <>
                <Text style={styles.pageTitle}>Account</Text>
                <View style={styles.profile}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{(user?.name?.trim().charAt(0) || 'P').toUpperCase()}</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.cardTitle}>{user?.name ?? 'Pepsi fan'}</Text>
                    <Text style={styles.cardBody}>{user?.email ?? 'Signed in on this device'}</Text>
                  </View>
                </View>
                <View style={styles.cardBtn}>
                  <PillButton label="Sign out" color="black" onPress={onSignOut} />
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </BlurTargetView>

      {/* Outside the blur target so it never tries to blur itself. */}
      <GlassTabBar active={tab} onChange={setTab} blurTarget={blurTarget} />

      <BagSheet visible={bagOpen} onClose={() => setBagOpen(false)} />
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  page: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: PAGE_PAD,
    paddingTop: 10,
    gap: 18,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  empty: { paddingVertical: 28, alignItems: 'center', gap: 8 },
  emptyText: { fontFamily: fonts.body, fontSize: 14, color: colors.slate },
  link: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.red },
  pageTitle: { fontFamily: fonts.display, fontSize: 30, color: colors.black, includeFontPadding: false, paddingTop: 6 },
  card: { borderRadius: 24, backgroundColor: colors.ice, padding: 20, gap: 6 },
  cardKicker: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 1.6, color: colors.blue },
  cardTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.black },
  cardBody: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.slate },
  cardBtn: { marginTop: 8, alignSelf: 'flex-start' },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 24, backgroundColor: colors.ice, padding: 18 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
});
