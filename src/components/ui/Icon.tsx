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
  | 'chevronRight'
  | 'chevronDown'
  | 'pin'
  | 'clock'
  | 'grid'
  | 'receipt'
  | 'image'
  | 'card'
  | 'bank'
  | 'hash'
  | 'cash'
  | 'target'
  | 'lock'
  | 'chevronLeft'
  | 'copy'
  | 'truck'
  | 'logout'
  | 'trash';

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
      {name === 'trash' && (
        <>
          <Polyline points="3 6 5 6 21 6" />
          <Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <Path d="M10 11v6" />
          <Path d="M14 11v6" />
          <Path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </>
      )}
      {name === 'close' && (
        <>
          <Path d="M18 6L6 18" />
          <Path d="M6 6l12 12" />
        </>
      )}
      {name === 'chevronRight' && <Polyline points="9 18 15 12 9 6" />}
      {name === 'chevronDown' && <Polyline points="6 9 12 15 18 9" />}
      {name === 'pin' && (
        <>
          <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <Circle cx={12} cy={10} r={3} />
        </>
      )}
      {name === 'clock' && (
        <>
          <Circle cx={12} cy={12} r={10} />
          <Polyline points="12 6 12 12 16 14" />
        </>
      )}
      {name === 'grid' && (
        <>
          <Rect x={3} y={3} width={7} height={7} rx={1} />
          <Rect x={14} y={3} width={7} height={7} rx={1} />
          <Rect x={14} y={14} width={7} height={7} rx={1} />
          <Rect x={3} y={14} width={7} height={7} rx={1} />
        </>
      )}
      {name === 'receipt' && (
        <>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Polyline points="14 2 14 8 20 8" />
          <Path d="M16 13H8" />
          <Path d="M16 17H8" />
          <Path d="M10 9H8" />
        </>
      )}
      {name === 'image' && (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={2} />
          <Circle cx={8.5} cy={8.5} r={1.5} />
          <Polyline points="21 15 16 10 5 21" />
        </>
      )}
      {name === 'card' && (
        <>
          <Rect x={2} y={5} width={20} height={14} rx={2} />
          <Path d="M2 10h20" />
        </>
      )}
      {name === 'bank' && (
        <>
          <Path d="M3 10l9-6 9 6" />
          <Path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
          <Path d="M3 21h18" />
        </>
      )}
      {name === 'hash' && (
        <>
          <Path d="M5 9h14M4 15h14" />
          <Path d="M10 3L8 21M16 3l-2 18" />
        </>
      )}
      {name === 'cash' && (
        <>
          <Rect x={2} y={6} width={20} height={12} rx={2} />
          <Circle cx={12} cy={12} r={2.5} />
          <Path d="M6 12h.01M18 12h.01" />
        </>
      )}
      {name === 'target' && (
        <>
          <Circle cx={12} cy={12} r={7} />
          <Circle cx={12} cy={12} r={2.5} />
          <Path d="M12 1v4M12 19v4M1 12h4M19 12h4" />
        </>
      )}
      {name === 'lock' && (
        <>
          <Rect x={4} y={11} width={16} height={10} rx={2} />
          <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
      )}
      {name === 'chevronLeft' && <Polyline points="15 18 9 12 15 6" />}
      {name === 'copy' && (
        <>
          <Rect x={9} y={9} width={12} height={12} rx={2} />
          <Path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </>
      )}
      {name === 'truck' && (
        <>
          <Path d="M1 4h13v12H1z" />
          <Path d="M14 8h4l4 4v4h-8z" />
          <Circle cx={5.5} cy={18.5} r={2} />
          <Circle cx={18.5} cy={18.5} r={2} />
        </>
      )}
      {name === 'logout' && (
        <>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <Polyline points="16 17 21 12 16 7" />
          <Path d="M21 12H9" />
        </>
      )}
    </Svg>
  );
});
