import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSafeTop } from '../hooks/useSafeTop';
import { BlurTargetView } from 'expo-blur';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useBagStore } from '../store/bagStore';
import { COLD_DRINKS, PROMO_CRATES, PROMO_FAMILY, PROMO_SALE, type DrinkCategory, type HeroSlide, type Promo } from '../content/home';
import { HomeTopBar } from '../components/home/HomeTopBar';
import { SearchBar } from '../components/home/SearchBar';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { CategoryChips } from '../components/home/CategoryChips';
import { SectionHead } from '../components/home/SectionHead';
import { ProductCard } from '../components/home/ProductCard';
import { MomentsRow } from '../components/home/MomentsRow';
import { PromoBanner } from '../components/home/PromoBanner';
import { PromoVideoBanner } from '../components/home/PromoVideoBanner';
import { BagSheet } from '../components/home/BagSheet';
import { ProductDetail } from '../components/home/ProductDetail';
import { CheckoutFlow } from '../components/checkout/CheckoutFlow';
import { LocationSheet } from '../components/checkout/LocationSheet';
import { OrdersScreen } from './OrdersScreen';
import { BrowseScreen, type BrowseIntent } from './BrowseScreen';
import { DropHeader } from '../components/nav/DropHeader';
import { AccountDrawer } from '../components/account/AccountDrawer';
import { useDropHeader } from '../hooks/useDropHeader';
import { GlassTabBar, TAB_BAR_GAP, TAB_BAR_HEIGHT, type TabKey } from '../components/nav/GlassTabBar';

const PAGE_PAD = 20;
const GRID_GAP = 14;
/**
 * Home, Browse and Orders are built. Account is a side panel.
 * The root pads the top safe area so content never sits under the status bar or camera cutout.
 */
export const HomeScreen = memo(function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const topPad = useSafeTop();

  const items = useBagStore((s) => s.items);
  const addItem = useBagStore((s) => s.addItem);
  const removeItem = useBagStore((s) => s.removeItem);

  const [tab, setTabRaw] = useState<TabKey>('home');
  // Each page eases in (fade plus a short rise) instead of appearing in a snap.
  const pageIn = useSharedValue(1);
  const pageStyle = useAnimatedStyle(() => ({ opacity: pageIn.value, transform: [{ translateY: (1 - pageIn.value) * 14 }] }));
  const setTab = useCallback((t: TabKey) => {
    setTabRaw((cur) => {
      if (cur !== t) {
        pageIn.value = 0;
        pageIn.value = withTiming(1, { duration: 380, easing: Easing.bezier(0.22, 1, 0.36, 1) });
      }
      return t;
    });
  }, [pageIn]);
  const [category, setCategory] = useState<DrinkCategory>('All');
  const [query, setQuery] = useState('');
  const [browseIntent, setBrowseIntent] = useState<BrowseIntent | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [openOrderId, setOpenOrderId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = useMemo(() => COLD_DRINKS.find((d) => d.id === detailId) ?? null, [detailId]);
  const addMany = useCallback(
    (id: string, n: number) => {
      for (let i = 0; i < n; i += 1) addItem(id);
    },
    [addItem],
  );

  // Android needs to know which view sits behind the glass so it can blur it.
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // The bubble counts different products, not total quantity.
  const bagCount = useMemo(() => Object.keys(items).length, [items]);

  // The fixed header drops in on scroll down for Home, Browse and Orders, and starts hidden on each page.
  const { progress, onScroll, reset } = useDropHeader();
  useEffect(() => reset(), [tab, reset]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLD_DRINKS.filter((d) => {
      const catOk = category === 'All' || d.category === category;
      const queryOk = !q || d.name.toLowerCase().includes(q) || d.size.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [category, query]);

  const searching = query.trim().length > 0;
  // Home shows a taste of the catalog. Any filter or search shows everything that matches.
  const list = searching || category !== 'All' ? matches : matches.slice(0, 4);

  const bottomRoom = Math.max(insets.bottom, TAB_BAR_GAP) + TAB_BAR_HEIGHT + 28;

  const cols = width >= 860 ? 3 : 2;
  const contentW = Math.min(width, 1120) - PAGE_PAD * 2;
  const cardW = Math.floor((contentW - GRID_GAP * (cols - 1)) / cols);

  // Buttons that point at a category open Browse. Browse then filters once it has arrived.
  const goBrowse = useCallback((c: DrinkCategory) => {
    setBrowseIntent({ category: c, nonce: Date.now() });
    setTab('browse');
  }, []);
  const onIntentDone = useCallback(() => setBrowseIntent(null), []);
  const onHeroCta = useCallback((slide: HeroSlide) => goBrowse(slide.category), [goBrowse]);
  const onSale = useCallback((c: DrinkCategory) => goBrowse(c), [goBrowse]);
  const onPromo = useCallback((promo: Promo) => goBrowse(promo.category), [goBrowse]);

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <BlurTargetView ref={blurTarget} style={styles.flex}>
        <Animated.View style={[styles.flex, pageStyle]}>
        {tab === 'home' ? (
          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={{ paddingBottom: bottomRoom }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onScroll={onScroll}
            scrollEventThrottle={16}
          >
            <View style={styles.page}>
              <HomeTopBar bagCount={bagCount} onBag={() => setBagOpen(true)} onLocation={() => setLocationOpen(true)} />
              <SearchBar value={query} onChange={setQuery} />

              {!searching && <HeroCarousel onCta={onHeroCta} />}

              <CategoryChips active={category} onChange={setCategory} inset={PAGE_PAD} />

              <SectionHead title={searching ? 'Results' : 'Fresh from the cooler'} />

              {list.length === 0 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>Nothing here yet. Try another word.</Text>
                  <Pressable
                    onPress={() => {
                      setQuery('');
                      setCategory('All');
                    }}
                  >
                    <Text style={styles.link}>Start over</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={[styles.grid, { gap: GRID_GAP }]}>
                  {list.map((d) => (
                    <ProductCard key={d.id} drink={d} qty={items[d.id] ?? 0} width={cardW} onAdd={addItem} onRemove={removeItem} onOpen={setDetailId} />
                  ))}
                </View>
              )}

              {!searching && (
                <>
                  <SectionHead title="Vibes on tap" />
                  <MomentsRow inset={PAGE_PAD} onShop={goBrowse} />

                  <SectionHead title="Six pack sale" />
                  <PromoVideoBanner promo={PROMO_SALE} onPress={onSale} />

                  <SectionHead title="Stock the cooler" />
                  <PromoBanner promo={PROMO_CRATES} onPress={onPromo} />

                  <SectionHead title="Share the fizz" />
                  <PromoBanner promo={PROMO_FAMILY} height={160} onPress={onPromo} />
                </>
              )}
            </View>
          </ScrollView>
        ) : tab === 'browse' ? (
          <BrowseScreen items={items} onAdd={addItem} onRemove={removeItem} onOpen={setDetailId} bagCount={bagCount} onBag={() => setBagOpen(true)} onScroll={onScroll} bottomRoom={bottomRoom} intent={browseIntent} onIntentDone={onIntentDone} />
        ) : tab === 'orders' ? (
          <OrdersScreen
            openId={openOrderId}
            onOpenChange={setOpenOrderId}
            onStartShopping={() => goBrowse('All')}
            bottomRoom={bottomRoom}
            onScroll={onScroll}
          />
        ) : (
          <View style={styles.flex} />
        )}
        </Animated.View>
      </BlurTargetView>

      {/* Fixed header for Home, Browse and Orders. Slides down on scroll down, tucks away on scroll up. */}
      {(tab === 'home' || tab === 'browse' || tab === 'orders') && (
        <DropHeader progress={progress} topPad={topPad} bagCount={bagCount} onBag={() => setBagOpen(true)} />
      )}

      {/* Outside the blur target so it never tries to blur itself. */}
      <GlassTabBar
        active={accountOpen ? 'account' : tab}
        // Account opens the side panel instead of switching page.
        onChange={(t) => (t === 'account' ? setAccountOpen(true) : setTab(t))}
        blurTarget={blurTarget}
      />

      {/* After the tab bar so it draws above it. */}
      <AccountDrawer
        open={accountOpen}
        onOpenChange={setAccountOpen}
        onOrders={() => setTab('orders')}
        onLocation={() => setLocationOpen(true)}
      />

      <ProductDetail
        drink={detail}
        bagCount={bagCount}
        onClose={() => setDetailId(null)}
        onBag={() => {
          setDetailId(null);
          setBagOpen(true);
        }}
        onAdd={addMany}
      />
      <BagSheet
        visible={bagOpen}
        onClose={() => setBagOpen(false)}
        onCheckout={() => {
          setBagOpen(false);
          setCheckoutOpen(true);
        }}
      />
      <LocationSheet visible={locationOpen} onClose={() => setLocationOpen(false)} />
      <CheckoutFlow
        visible={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onTrack={(id) => {
          setCheckoutOpen(false);
          setTab('orders');
          setOpenOrderId(id);
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  page: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: PAGE_PAD, paddingTop: 10, gap: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  empty: { paddingVertical: 28, alignItems: 'center', gap: 8 },
  emptyText: { fontFamily: fonts.body, fontSize: 14, color: colors.slate },
  link: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.blue },
});
