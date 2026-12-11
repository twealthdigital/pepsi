import { memo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { MOMENTS } from '../../content/home';
import { MediaPlaceholder } from './MediaPlaceholder';

const TILE_W = 138;
const TILE_H = 176;

/** Horizontal strip of lifestyle photos. Slots stay blank until real photos are added in content/home.ts. */
export const MomentsRow = memo(function MomentsRow({ inset }: { inset: number }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.row, { paddingHorizontal: inset }]}
      style={{ marginHorizontal: -inset }}
    >
      {MOMENTS.map((m) => (
        <View key={m.id} style={styles.tile}>
          {m.image ? (
            <>
              <Image source={m.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} />
              <View pointerEvents="none" style={styles.scrim} />
            </>
          ) : (
            <MediaPlaceholder tone="dark" label="Photo soon" style={styles.slot} />
          )}
          <Text style={styles.caption}>{m.caption}</Text>
        </View>
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  row: { gap: 12 },
  tile: { width: TILE_W, height: TILE_H, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.blueDeep, justifyContent: 'flex-end' },
  slot: { borderWidth: 0, paddingBottom: 30 },
  scrim: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 80, backgroundColor: colors.black, opacity: 0.35 },
  caption: { fontFamily: fonts.bodyStrong, fontSize: 14, lineHeight: 17, color: colors.white, padding: 12 },
});
