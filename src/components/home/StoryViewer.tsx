import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSafeTop } from '../../hooks/useSafeTop';
import Svg, { Defs, LinearGradient, Rect as SvgRect, Stop } from 'react-native-svg';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { easings } from '../../theme/motion';
import type { DrinkCategory, Moment } from '../../content/home';
import { ImageFill, VideoFill } from '../media/MediaFill';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';

export type TileRect = { x: number; y: number; w: number; h: number };

type Props = {
  moments: readonly Moment[];
  startIndex: number;
  /** Where the tapped tile sits on screen. The story grows out of this box. */
  origin: TileRect;
  /** Fresh on screen box of any tile, so closing lands on the tile of the story being watched. */
  measure: (index: number) => Promise<TileRect | null>;
  onIndex: (index: number) => void;
  onClosed: () => void;
  onShop: (category: DrinkCategory) => void;
};

const OPEN_MS = 460;
const CLOSE_MS = 380;
const TILE_RADIUS = 22;
const MAX_STORY_W = 480;
const closeEase = Easing.bezier(0.4, 0, 0.2, 1);

const Segment = memo(function Segment({
  status,
  progress,
}: {
  status: 'done' | 'active' | 'idle';
  progress: SharedValue<number>;
}) {
  const fill = useAnimatedStyle(() => ({
    width: `${(status === 'done' ? 1 : status === 'active' ? progress.value : 0) * 100}%`,
  }));
  return (
    <View style={styles.segTrack}>
      <Animated.View style={[styles.segFill, fill]} />
    </View>
  );
});

/** Soft dark fade at the top or bottom edge so white text stays readable on any photo. */
const EdgeFade = memo(function EdgeFade({ edge, height }: { edge: 'top' | 'bottom'; height: number }) {
  const id = `fade-${edge}`;
  const top = edge === 'top';
  return (
    <View pointerEvents="none" style={[styles.fade, top ? { top: 0 } : { bottom: 0 }, { height }]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.black} stopOpacity={top ? 0.5 : 0} />
            <Stop offset="1" stopColor={colors.black} stopOpacity={top ? 0 : 0.72} />
          </LinearGradient>
        </Defs>
        <SvgRect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
});

/**
 * Full screen story player. It opens by growing out of the tapped tile and closes by shrinking
 * back into the tile of the story being watched. Taps on the right go forward, taps on the left
 * go back, and a story moves on by itself when its bar fills.
 */
export const StoryViewer = memo(function StoryViewer({ moments, startIndex, origin, measure, onIndex, onClosed, onShop }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const safeTop = useSafeTop();

  // Final box. On a phone this is the whole screen. On a wide screen it is a centred phone column.
  const fw = Math.min(width, MAX_STORY_W);
  const fh = height;
  const fx = (width - fw) / 2;
  const fy = 0;

  const [idx, setIdx] = useState(startIndex);
  const [started, setStarted] = useState(false);
  const [closing, setClosing] = useState(false);
  const [run, setRun] = useState(0);
  const idxRef = useRef(startIndex);
  const closingRef = useRef(false);
  const pendingShop = useRef<DrinkCategory | null>(null);

  const p = useSharedValue(0);
  const bar = useSharedValue(0);
  const ox = useSharedValue(origin.x);
  const oy = useSharedValue(origin.y);
  const ow = useSharedValue(origin.w);
  const oh = useSharedValue(origin.h);

  useEffect(() => {
    p.value = withTiming(1, { duration: OPEN_MS, easing: easings.swell }, (finished) => {
      if (finished) scheduleOnRN(setStarted, true);
    });
    return () => cancelAnimation(p);
  }, [p]);

  const finishClose = useCallback(() => {
    onClosed();
    if (pendingShop.current) onShop(pendingShop.current);
  }, [onClosed, onShop]);

  const close = useCallback(
    async (thenShop?: DrinkCategory) => {
      if (closingRef.current) return;
      closingRef.current = true;
      pendingShop.current = thenShop ?? null;
      setClosing(true);
      cancelAnimation(bar);
      const r = await measure(idxRef.current);
      if (r) {
        ox.value = r.x;
        oy.value = r.y;
        ow.value = r.w;
        oh.value = r.h;
      }
      p.value = withTiming(0, { duration: CLOSE_MS, easing: closeEase }, (finished) => {
        if (finished) scheduleOnRN(finishClose);
      });
    },
    [bar, measure, ox, oy, ow, oh, p, finishClose],
  );

  const go = useCallback(
    (n: number) => {
      idxRef.current = n;
      setIdx(n);
      onIndex(n);
    },
    [onIndex],
  );

  const next = useCallback(() => {
    const n = idxRef.current + 1;
    if (n >= moments.length) void close();
    else go(n);
  }, [moments.length, close, go]);

  const prev = useCallback(() => {
    const n = idxRef.current - 1;
    if (n < 0) setRun((r) => r + 1);
    else go(n);
  }, [go]);

  // One bar fills per story. When it is full the next story starts.
  useEffect(() => {
    if (!started || closingRef.current) return;
    bar.value = 0;
    bar.value = withTiming(1, { duration: moments[idx].duration, easing: Easing.linear }, (finished) => {
      if (finished) scheduleOnRN(next);
    });
    return () => cancelAnimation(bar);
  }, [idx, started, run, bar, moments, next]);

  const box = useAnimatedStyle(() => {
    const t = p.value;
    return {
      left: ox.value + (fx - ox.value) * t,
      top: oy.value + (fy - oy.value) * t,
      width: ow.value + (fw - ow.value) * t,
      height: oh.value + (fh - oh.value) * t,
      borderRadius: TILE_RADIUS * (1 - t),
    };
  });
  const backdrop = useAnimatedStyle(() => ({ opacity: p.value }));
  // Tile caption fades out as the card lifts, the story text fades in once it is nearly full screen.
  const tileCaption = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - p.value * 5) }));
  const ui = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (p.value - 0.6) / 0.4)) }));

  const m = moments[idx];
  const topPad = safeTop + 2;
  const bottomPad = Math.max(insets.bottom, 16) + 28;

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={() => void close()}>
      <View style={styles.fill}>
        <Animated.View pointerEvents="none" style={[styles.backdrop, backdrop]} />

        <Animated.View style={[styles.card, box]}>
          {m.media.kind === 'video' ? (
            <VideoFill key={m.id} source={m.media.source} poster={m.media.poster} playing />
          ) : (
            <ImageFill key={m.id} source={m.media.source} />
          )}

          <Animated.Text pointerEvents="none" style={[styles.tileCaption, tileCaption]} numberOfLines={2}>
            {m.caption}
          </Animated.Text>

          <Animated.View
            pointerEvents={started && !closing ? 'auto' : 'none'}
            style={[styles.ui, { width: fw, height: fh }, ui]}
          >
            <EdgeFade edge="top" height={topPad + 110} />
            <EdgeFade edge="bottom" height={bottomPad + 190} />

            <View style={StyleSheet.absoluteFill}>
              <Pressable accessibilityLabel="Previous story" onPress={prev} style={styles.zoneLeft} />
              <Pressable accessibilityLabel="Next story" onPress={next} style={styles.zoneRight} />
            </View>

            <View pointerEvents="box-none" style={[styles.top, { paddingTop: topPad }]}>
              <View pointerEvents="none" style={styles.segments}>
                {moments.map((s, i) => (
                  <Segment key={s.id} status={i < idx ? 'done' : i === idx ? 'active' : 'idle'} progress={bar} />
                ))}
              </View>
              <View pointerEvents="box-none" style={styles.header}>
                <View style={styles.avatar}>
                  <Logo size={30} />
                </View>
                <View style={styles.headText}>
                  <Text style={styles.headTitle}>Vibes on tap</Text>
                  <Text style={styles.headSub}>Lagos · just now</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close story"
                  hitSlop={10}
                  onPress={() => void close()}
                  style={styles.closeBtn}
                >
                  <Icon name="close" size={18} color={colors.white} strokeWidth={2.4} />
                </Pressable>
              </View>
            </View>

            <View pointerEvents="box-none" style={[styles.bottom, { paddingBottom: bottomPad }]}>
              <Text pointerEvents="none" style={styles.title}>
                {m.title}
              </Text>
              <Text pointerEvents="none" style={styles.sub}>
                {m.sub}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={m.cta}
                onPress={() => void close(m.category)}
                style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
              >
                <Text style={styles.ctaText}>{m.cta}</Text>
              </Pressable>
            </View>
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.black },
  card: { position: 'absolute', overflow: 'hidden', backgroundColor: colors.black },
  tileCaption: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
    lineHeight: 17,
    color: colors.white,
  },
  ui: { position: 'absolute', left: 0, top: 0 },
  fade: { position: 'absolute', left: 0, right: 0 },
  zoneLeft: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '35%' },
  zoneRight: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '65%' },
  top: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: 14, gap: 12 },
  segments: { flexDirection: 'row', gap: 4 },
  segTrack: { flex: 1, height: 3, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.35)' },
  segFill: { height: '100%', backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: { flex: 1 },
  headTitle: { fontFamily: fonts.bodyStrong, fontSize: 14, color: colors.white },
  headSub: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(10,10,16,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, gap: 6 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 33, color: colors.white, includeFontPadding: false },
  sub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: 'rgba(255,255,255,0.85)' },
  cta: {
    alignSelf: 'flex-start',
    marginTop: 14,
    height: 44,
    paddingHorizontal: 24,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
});
