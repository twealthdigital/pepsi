import { memo, useCallback, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { MOMENTS, type DrinkCategory } from '../../content/home';
import { StoryViewer, type TileRect } from './StoryViewer';

const TILE_W = 138;
const TILE_H = 176;
const GAP = 12;
const TILE_RADIUS = 22;

type Open = { index: number; origin: TileRect };

/**
 * Horizontal strip of story tiles. Tap one and its story grows out of the tile. Close it and the
 * story shrinks back into the tile of whichever story you ended on.
 */
export const MomentsRow = memo(function MomentsRow({ inset, onShop }: { inset: number; onShop: (c: DrinkCategory) => void }) {
  const { width: winW } = useWindowDimensions();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollX = useRef(0);
  const tiles = useRef<Record<number, ComponentRef<typeof View> | null>>({});
  const [open, setOpen] = useState<Open | null>(null);
  const [current, setCurrent] = useState<number | null>(null);

  const measureTile = useCallback(
    (i: number) =>
      new Promise<TileRect | null>((resolve) => {
        const v = tiles.current[i];
        if (!v) return resolve(null);
        v.measureInWindow((x, y, w, h) => resolve({ x, y, w, h }));
      }),
    [],
  );

  // If the story you ended on has scrolled out of view, bring its tile back first so the story has somewhere to land.
  const measureForClose = useCallback(
    async (i: number) => {
      const left = inset + i * (TILE_W + GAP);
      const visible = left >= scrollX.current && left + TILE_W <= scrollX.current + winW;
      if (!visible) {
        const x = Math.max(0, left - inset);
        scrollRef.current?.scrollTo({ x, animated: false });
        scrollX.current = x;
        await new Promise((r) => setTimeout(r, 80));
      }
      return measureTile(i);
    },
    [inset, winW, measureTile],
  );

  const openStory = useCallback(
    async (i: number) => {
      if (open) return;
      const r = await measureTile(i);
      if (!r) return;
      setCurrent(i);
      setOpen({ index: i, origin: r });
    },
    [open, measureTile],
  );

  const onClosed = useCallback(() => {
    setOpen(null);
    setCurrent(null);
  }, []);

  return (
    <>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.row, { paddingHorizontal: inset }]}
        style={{ marginHorizontal: -inset }}
        scrollEventThrottle={32}
        onScroll={(e) => {
          scrollX.current = e.nativeEvent.contentOffset.x;
        }}
      >
        {MOMENTS.map((m, i) => (
          <View
            key={m.id}
            ref={(v) => {
              tiles.current[i] = v;
            }}
            collapsable={false}
            style={current === i ? styles.hidden : undefined}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open story: ${m.caption}`}
              onPress={() => void openStory(i)}
              style={styles.tile}
            >
              <Image source={m.thumb} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} />
              <View pointerEvents="none" style={styles.scrim} />
              <Text style={styles.caption}>{m.caption}</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>

      {open && (
        <StoryViewer
          moments={MOMENTS}
          startIndex={open.index}
          origin={open.origin}
          measure={measureForClose}
          onIndex={setCurrent}
          onClosed={onClosed}
          onShop={onShop}
        />
      )}
    </>
  );
});

const styles = StyleSheet.create({
  row: { gap: GAP },
  hidden: { opacity: 0 },
  tile: { width: TILE_W, height: TILE_H, borderRadius: TILE_RADIUS, overflow: 'hidden', backgroundColor: colors.blueDeep, justifyContent: 'flex-end' },
  scrim: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 80, backgroundColor: colors.black, opacity: 0.35 },
  caption: { fontFamily: fonts.bodyStrong, fontSize: 14, lineHeight: 17, color: colors.white, padding: 12 },
});
