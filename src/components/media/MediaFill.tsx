import { memo, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { VideoView, useVideoPlayer, type VideoSource } from 'expo-video';
import type { SlideMedia } from '../../content/onboarding';
import { colors } from '../../theme/colors';
import { MEDIA_SCRIM } from '../../theme/media';

/** Edge to edge image. Always cover, never boxed. */
export const ImageFill = memo(function ImageFill({ source }: { source: ImageSource }) {
  return <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />;
});

type VideoProps = { source: VideoSource; poster: ImageSource; playing: boolean };

/** Edge to edge looping muted video. Poster covers it until the first frame lands. */
export const VideoFill = memo(function VideoFill({ source, poster, playing }: VideoProps) {
  const [rendered, setRendered] = useState(false);
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
  });

  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [playing, player]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        // textureView respects clipping, transforms and opacity. The default SurfaceView on
        // Android draws outside the slide's bounds, which leaked the previous slide's edge.
        surfaceType="textureView"
        nativeControls={false}
        onFirstFrameRender={() => setRendered(true)}
      />
      {!rendered && <ImageFill source={poster} />}
    </View>
  );
});

/** Picks the right fill for a slide's media and dims it with a flat black scrim. */
export const MediaFill = memo(function MediaFill({ media, playing }: { media: SlideMedia; playing: boolean }) {
  if (media.kind === 'none') return null;
  return (
    <>
      {media.kind === 'video' ? (
        <VideoFill source={media.source} poster={media.poster} playing={playing} />
      ) : (
        <ImageFill source={media.source} />
      )}
      <View pointerEvents="none" style={styles.scrim} />
    </>
  );
});

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.black, opacity: MEDIA_SCRIM },
});
