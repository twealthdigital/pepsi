// 50% white, 30% blue, 15% red, 5% black. Solid colors only, no alpha.
export const colors = {
  white: '#FFFFFF',
  ice: '#EEF3FC',
  blue: '#0B3DB8',
  blueDeep: '#072A85',
  red: '#E32934',
  black: '#0A0A10',
  slate: '#6B7280',
  line: '#E6EAF2',
} as const;

export type ColorName = keyof typeof colors;
