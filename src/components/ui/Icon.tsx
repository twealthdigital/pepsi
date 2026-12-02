import { memo } from 'react';
import Svg, { Circle, Path, Polyline, Rect } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'compass'
  | 'gift'
  | 'user'
  | 'bell'
  | 'bag'
  | 'search'
  | 'plus'
  | 'minus'
  | 'bolt'
  | 'check'
  | 'close'
  | 'chevronRight';

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number };

/** Hand picked 24x24 outline icons (Feather geometry) so we do not bundle an icon font. */
export const Icon = memo(function Icon({ name, size = 22, color = '#FFFFFF', strokeWidth = 2 }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'home' && (
        <>
          <Path d="M3 9.5L12 3l9 6.5V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5z" />
          <Polyline points="9 22 9 12 15 12 15 22" />
        </>
      )}
      {name === 'compass' && (
        <>
          <Circle cx={12} cy={12} r={10} />
          <Path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
        </>
      )}
      {name === 'gift' && (
        <>
          <Polyline points="20 12 20 22 4 22 4 12" />
          <Rect x={2} y={7} width={20} height={5} rx={1} />
          <Path d="M12 22V7" />
          <Path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <Path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </>
      )}
      {name === 'user' && (
        <>
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <Circle cx={12} cy={7} r={4} />
        </>
      )}
      {name === 'bell' && (
        <>
          <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </>
      )}
      {name === 'bag' && (
        <>
          <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <Path d="M3 6h18" />
          <Path d="M16 10a4 4 0 0 1-8 0" />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle cx={11} cy={11} r={8} />
          <Path d="M21 21l-4.35-4.35" />
        </>
      )}
      {name === 'plus' && (
        <>
          <Path d="M12 5v14" />
          <Path d="M5 12h14" />
        </>
      )}
      {name === 'minus' && <Path d="M5 12h14" />}
      {name === 'bolt' && <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />}
      {name === 'check' && <Polyline points="20 6 9 17 4 12" />}
      {name === 'close' && (
        <>
          <Path d="M18 6L6 18" />
          <Path d="M6 6l12 12" />
        </>
      )}
      {name === 'chevronRight' && <Polyline points="9 18 15 12 9 6" />}
    </Svg>
  );
});
