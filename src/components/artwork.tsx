import { Image } from 'expo-image';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { findDrawing } from '@/api/sample/drawings';
import { useColors } from '@/theme';

import { Icon } from './icon';

type Props = { url: string | null; width: DimensionValue; height: DimensionValue; radius?: number };

/** A cover, poster or photo, cropped to fill its box. */
export function Artwork({ url, width, height, radius = 0 }: Props) {
  const colors = useColors();
  return (
    <View style={[styles.box, { backgroundColor: colors.card }, { width, height, borderRadius: radius }]} aria-hidden>
      <Picture url={url} />
    </View>
  );
}

function Picture({ url }: { url: string | null }) {
  const colors = useColors();
  const drawing = url?.startsWith('sample:') ? findDrawing(url) : undefined;
  if (drawing) {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        {/* Wider than the drawing, so the background still reaches the edges of any box. */}
        <Rect x={-200} y={-200} width={500} height={500} fill={drawing.background} />
        {drawing.shapes.map((s) => (
          <Path key={s.path} d={s.path} fill={s.fill} />
        ))}
      </Svg>
    );
  }
  if (url) return <Image source={url} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />;
  return <Icon name="music" color={colors.muted} size={24} />;
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
