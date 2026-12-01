import { memo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../../theme/colors';
import { PEPSI_LOGO_PATHS, PEPSI_LOGO_VIEWBOX } from './pepsiLogoPaths';

export type LogoVariant =
  /** Official colors. Use on white or light backgrounds. */
  | 'full'
  /** Ring and lettering in white, caps keep their colors. Use on dark or photo backgrounds. */
  | 'onDark'
  /** One flat color for everything. Pass `color`. */
  | 'mono';

type Props = {
  /** Rendered width and height in px. The logo is square and scales cleanly. */
  size?: number;
  variant?: LogoVariant;
  /** Used by the mono variant. */
  color?: string;
  /** Per part overrides. They win over the variant. */
  ringColor?: string;
  textColor?: string;
  topColor?: string;
  bottomColor?: string;
  /** Fill of the disc behind the globe. Defaults to white, or transparent for mono. */
  discColor?: string;
};

const OFFICIAL = { ring: colors.black, text: colors.black, top: '#FF1400', bottom: '#0E0E8F', disc: colors.white };

/** Official Pepsi globe as vector paths. Every part can be recolored. */
export const Logo = memo(function Logo({
  size = 32,
  variant = 'full',
  color = colors.blue,
  ringColor,
  textColor,
  topColor,
  bottomColor,
  discColor,
}: Props) {
  const base =
    variant === 'mono'
      ? { ring: color, text: color, top: color, bottom: color, disc: 'none' }
      : variant === 'onDark'
        ? { ...OFFICIAL, ring: colors.white, text: colors.white, disc: 'none' }
        : OFFICIAL;

  return (
    <Svg width={size} height={size} viewBox={PEPSI_LOGO_VIEWBOX} accessibilityLabel="Pepsi" accessibilityRole="image">
      <Circle cx={50} cy={50} r={49} fill={discColor ?? base.disc} />
      <Path d={PEPSI_LOGO_PATHS.top} fill={topColor ?? base.top} fillRule="evenodd" />
      <Path d={PEPSI_LOGO_PATHS.bottom} fill={bottomColor ?? base.bottom} fillRule="evenodd" />
      <Path d={PEPSI_LOGO_PATHS.ring} fill={ringColor ?? base.ring} fillRule="evenodd" />
      <Path d={PEPSI_LOGO_PATHS.letters} fill={textColor ?? base.text} fillRule="evenodd" />
    </Svg>
  );
});
