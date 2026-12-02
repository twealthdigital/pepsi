import type { ImageSource } from 'expo-image';
import type { VideoSource } from 'expo-video';
import { colors } from '../theme/colors';

export type HeroDrop = {
  id: string;
  tabLabel: string;
  kicker: string;
  headline: readonly [string, string];
  subcopy: string;
  cta: string;
  tempLabel: string;
  sizeLabel: string;
  bg: string;
  bgDeep: string;
  accent: string;
  waveColor: string;
  drinkId: string;
  poster: ImageSource;
  video?: VideoSource;
};

export const HERO_DROPS: readonly HeroDrop[] = [
  {
    id: 'classic',
    tabLabel: 'Classic',
    kicker: 'ICE COLD · CLASSIC POP',
    headline: ['CRACK', 'THE CHILL.'],
    subcopy: 'Crisp kola fizz and electric citrus snap, served frosty straight from the chill vault.',
    cta: 'Grab a Cold Can',
    tempLabel: '2°C Chilled',
    sizeLabel: '355 ml Can',
    bg: colors.blue,
    bgDeep: '#051E66',
    accent: colors.red,
    waveColor: '#1E5BFF',
    drinkId: 'pepsi-classic',
    poster: require('../../assets/images/onboarding/ob1_poster.jpg'),
    video: require('../../assets/videos/onboarding/ob1_pour.mp4'),
  },
  {
    id: 'max',
    tabLabel: 'Zero Max',
    kicker: 'ZERO SUGAR · FULL ROAR',
    headline: ['MAXIMUM', 'FIZZ. ZERO.'],
    subcopy: 'Unapologetic dark kola punch with zero sugar and loud, sharp carbonation.',
    cta: 'Pop a Zero Max',
    tempLabel: '1°C Frost',
    sizeLabel: 'Zero Sugar',
    bg: '#0E101C',
    bgDeep: '#1E0810',
    accent: colors.red,
    waveColor: colors.red,
    drinkId: 'pepsi-max',
    poster: require('../../assets/images/onboarding/ob4_cans.jpg'),
    video: require('../../assets/videos/onboarding/ob4_finale.mp4'),
  },
  {
    id: 'pour',
    tabLabel: 'Ice Pour',
    kicker: 'OVER ICE · NIGHT DROP',
    headline: ['POUR', 'THE BOLD.'],
    subcopy: 'Chilled 6-packs and cold-press party pours built for loud nights with the crew.',
    cta: 'Add Ice 6-Pack',
    tempLabel: 'Over Ice',
    sizeLabel: '6 × 355 ml',
    bg: colors.blueDeep,
    bgDeep: '#031240',
    accent: colors.red,
    waveColor: '#3B82F6',
    drinkId: 'pepsi-ice-pack',
    poster: require('../../assets/images/onboarding/ob4_poster.jpg'),
    video: require('../../assets/videos/onboarding/ob4_finale.mp4'),
  },
];

export type DrinkCategory = 'All' | 'Classics' | 'Zero Sugar' | 'Packs';

export const DRINK_CATEGORIES: readonly DrinkCategory[] = ['All', 'Classics', 'Zero Sugar', 'Packs'];

export type ColdDrink = {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<DrinkCategory, 'All'>;
  temp: string;
  size: string;
  price: number;
  tint: string;
  accent: string;
  image?: ImageSource;
  canLabel: string;
};

export const COLD_DRINKS: readonly ColdDrink[] = [
  {
    id: 'pepsi-classic',
    name: 'Pepsi Original',
    subtitle: 'Crisp signature kola fizz',
    category: 'Classics',
    temp: '2°C',
    size: '355 ml',
    price: 2.49,
    tint: '#0B3DB8',
    accent: '#E32934',
    image: require('../../assets/images/onboarding/ob1_poster.jpg'),
    canLabel: 'ORIGINAL',
  },
  {
    id: 'pepsi-max',
    name: 'Pepsi Zero Max',
    subtitle: 'Bold taste, zero sugar',
    category: 'Zero Sugar',
    temp: '1°C',
    size: '355 ml',
    price: 2.49,
    tint: '#0A0A10',
    accent: '#E32934',
    image: require('../../assets/images/onboarding/ob4_cans.jpg'),
    canLabel: 'MAX ZERO',
  },
  {
    id: 'pepsi-ice-pack',
    name: 'Ice Vault 6-Pack',
    subtitle: 'Chilled cans ready for the crew',
    category: 'Packs',
    temp: '2°C',
    size: '6 × 355 ml',
    price: 11.99,
    tint: '#072A85',
    accent: '#3B82F6',
    image: require('../../assets/images/onboarding/ob4_poster.jpg'),
    canLabel: '6-PACK',
  },
  {
    id: 'pepsi-wild-cherry',
    name: 'Wild Cherry Pop',
    subtitle: 'Sweet cherry rush on ice',
    category: 'Classics',
    temp: '2°C',
    size: '355 ml',
    price: 2.79,
    tint: '#A3122B',
    accent: '#FF4D6D',
    canLabel: 'CHERRY',
  },
  {
    id: 'pepsi-zero-lime',
    name: 'Zero Electric Lime',
    subtitle: 'Sharp citrus twist, zero sugar',
    category: 'Zero Sugar',
    temp: '1°C',
    size: '355 ml',
    price: 2.79,
    tint: '#0B4F6C',
    accent: '#22C55E',
    canLabel: 'LIME ZERO',
  },
  {
    id: 'pepsi-party-case',
    name: 'Midnight 12-Pack',
    subtitle: 'Classic & Zero Max mix',
    category: 'Packs',
    temp: '2°C',
    size: '12 × 355 ml',
    price: 19.99,
    tint: '#12183A',
    accent: '#E32934',
    image: require('../../assets/images/onboarding/ob3_poster.jpg'),
    canLabel: '12-PACK',
  },
];

export const EXPLORE_MOMENTS = [
  {
    id: 'rooftop',
    kicker: 'LIVE POP-UPS',
    title: 'Rooftop Cold Drops',
    body: 'Track mobile chill vans pouring 1°C Pepsi cans across city blocks every Friday.',
    image: require('../../assets/images/onboarding/ob3_poster.jpg'),
    accent: colors.blue,
  },
  {
    id: 'vault',
    kicker: 'LIMITED BATCH',
    title: 'Midnight Pour Sessions',
    body: 'Unlock small-batch cherry and electric citrus runs before they hit shelves.',
    image: require('../../assets/images/onboarding/ob4_poster.jpg'),
    accent: colors.red,
  },
] as const;

export const REWARD_PERKS = [
  { id: 'free-can', title: 'Free Chilled Can', cost: 150, detail: 'Redeem any 355 ml cold drop' },
  { id: 'six-pack', title: 'Crew 6-Pack Pass', cost: 600, detail: 'Instant pickup at partner coolers' },
  { id: 'merch-cap', title: 'Retro Globe Tee', cost: 1200, detail: 'Heavyweight Pepsi archival drop' },
] as const;
