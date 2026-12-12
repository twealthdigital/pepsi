import { memo, useEffect, useMemo, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { COLD_DRINKS, type DrinkCategory } from '../content/home';
import { HomeTopBar } from '../components/home/HomeTopBar';
import { SearchBar } from '../components/home/SearchBar';
import { CategoryChips } from '../components/home/CategoryChips';
import { SectionHead } from '../components/home/SectionHead';
import { AnimatedGrid } from '../components/home/AnimatedGrid';

const PAGE_PAD = 20;
const GRID_GAP = 14;
// Lets the page settle before the filter plays, so the person sees it arrive and then filter.
const ARRIVE_DELAY_MS = 550;

export type BrowseIntent = { category: DrinkCategory; nonce: number };

type Props = {
  items: Record<string, number>;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onOpen: (id: string) => void;
  bagCount: number;
  onBag: () => void;
  onScroll: ComponentProps<typeof ScrollView>['onScroll'];
  bottomRoom: number;
  /** Set when a button on another page sends the person here with a category to show. */
  intent?: BrowseIntent | null;
  onIntentDone?: () => void;
};

/** Every Pepsi product, with a working search and category filter. Logo and bag sit on top. */
export const BrowseScreen = memo(function BrowseScreen({ items, onAdd, onRemove, onOpen, bagCount, onBag, onScroll, bottomRoom, intent, onIntentDone }: Props) {
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DrinkCategory>('All');

  // Opens on All, then filters once the page has arrived.
  useEffect(() => {
    if (!intent) return;
    if (intent.category === 'All') {
      onIntentDone?.();
      return;
    }
    const t = setTimeout(() => {
      setCategory(intent.category);
      onIntentDone?.();
    }, ARRIVE_DELAY_MS);
    return () => clearTimeout(t);
  }, [intent, onIntentDone]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLD_DRINKS.filter((d) => {
      const catOk = category === 'All' || d.category === category;
      const queryOk = !q || d.name.toLowerCase().includes(q) || d.size.toLowerCase().includes(q) || d.category.toLowerCase().includes(q) || d.temp.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [category, query]);

  const cols = width >= 860 ? 3 : 2;
  const contentW = Math.min(width, 1120) - PAGE_PAD * 2;
  const cardW = Math.floor((contentW - GRID_GAP * (cols - 1)) / cols);
  const filtering = query.trim().length > 0 || category !== 'All';

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={{ paddingBottom: bottomRoom }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      onScroll={onScroll}
      scrollEventThrottle={16}
    >
      <View style={styles.page}>
        <HomeTopBar bagCount={bagCount} onBag={onBag} />
        <SearchBar value={query} onChange={setQuery} />
        <CategoryChips active={category} onChange={setCategory} inset={PAGE_PAD} />
        <SectionHead title={filtering ? `${list.length} ${list.length === 1 ? 'match' : 'matches'}` : `All Pepsi (${list.length})`} />

        {list.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Nothing here yet. Try another word.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setQuery('');
                setCategory('All');
              }}
            >
              <Text style={styles.link}>Start over</Text>
            </Pressable>
          </View>
        ) : (
          <AnimatedGrid list={list} items={items} width={cardW} gap={GRID_GAP} onAdd={onAdd} onRemove={onRemove} onOpen={onOpen} />
        )}
      </View>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: PAGE_PAD, paddingTop: 10, gap: 18 },
  empty: { paddingVertical: 28, alignItems: 'center', gap: 8 },
  emptyText: { fontFamily: fonts.body, fontSize: 14, color: colors.slate },
  link: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.blue },
});
