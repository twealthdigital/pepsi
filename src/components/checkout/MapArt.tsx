import { memo } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme/colors';

type Props = { seed: string; width: number; height: number };

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
  return h;
}

/**
 * A drawn street map in the app palette. No map tiles to load, so it works offline and on web.
 * The street grid turns and shifts with the place, so each address looks like its own spot.
 */
export const MapArt = memo(function MapArt({ seed, width, height }: Props) {
  const h = hash(seed);
  const angle = (h % 50) - 25;
  const shiftX = (h % 37) - 18;
  const shiftY = (h % 23) - 11;
  const cx = width / 2;
  const cy = height / 2;
  const roads = [-2, -1, 0, 1, 2].map((i) => 70 * i);

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Rect width={width} height={height} fill="#EAF0FB" />
      <G transform={`translate(${cx + shiftX} ${cy + shiftY}) rotate(${angle})`}>
        <Rect x={-300} y={-260} width={150} height={110} rx={18} fill="#DCEBE0" />
        <Rect x={110} y={70} width={170} height={120} rx={18} fill="#DCEBE0" />
        <Path d="M-320 150 C -200 110, -120 190, 0 160 S 220 120, 340 170 L 340 300 L -320 300 Z" fill="#C9DBF6" />
        {roads.map((o) => (
          <Path key={`v${o}`} d={`M${o} -300 L${o + 14} 300`} stroke={colors.white} strokeWidth={o === 0 ? 0 : 9} strokeLinecap="round" />
        ))}
        {roads.map((o) => (
          <Path key={`h${o}`} d={`M-340 ${o * 0.8} L340 ${o * 0.8 - 16}`} stroke={colors.white} strokeWidth={o === 0 ? 0 : 9} strokeLinecap="round" />
        ))}
        <Path d="M-340 22 L340 -20" stroke={colors.white} strokeWidth={22} strokeLinecap="round" />
        <Path d="M-340 22 L340 -20" stroke="#FBD9A8" strokeWidth={14} strokeLinecap="round" />
        <Path d="M-340 22 L340 -20" stroke={colors.white} strokeWidth={1.5} strokeDasharray="10 12" />
      </G>
      <Circle cx={cx} cy={cy + 10} r={22} fill={colors.blue} opacity={0.12} />
      <Circle cx={cx} cy={cy + 10} r={6} fill={colors.blue} opacity={0.25} />
      <G transform={`translate(${cx - 16} ${cy - 40})`}>
        <Path d="M16 0C7.2 0 0 7 0 15.6 0 27 16 42 16 42s16-15 16-26.4C32 7 24.8 0 16 0z" fill={colors.red} />
        <Circle cx={16} cy={15.5} r={6} fill={colors.white} />
      </G>
    </Svg>
  );
});
