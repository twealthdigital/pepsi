import type { ImageSource } from 'expo-image';
import type { SlideMedia } from './onboarding';

/** Placeholder address and ETA for the delivery row. Wire to real data later. */
export const DELIVERY = { address: 'Lekki Phase 1, Lagos', eta: '20 min' } as const;

export type DrinkCategory = 'All' | 'Cans' | 'Bottle' | 'Plastic' | 'Crates' | 'Pack';

export const DRINK_CATEGORIES: readonly DrinkCategory[] = ['All', 'Cans', 'Bottle', 'Plastic', 'Crates', 'Pack'];

export type ColdDrink = {
  id: string;
  name: string;
  category: Exclude<DrinkCategory, 'All'>;
  /** Pack size, shown first in the small line under the name. */
  size: string;
  /** Short note, shown after the size. */
  temp: string;
  /** Price in naira. */
  price: number;
  /** Backdrop colour for the bag sheet dot. */
  tint: string;
  /** Leave undefined to show a blank placeholder. Drop the photo in and add a require(). */
  image?: ImageSource;
};

export const COLD_DRINKS: readonly ColdDrink[] = [
  {
    id: 'glass-original',
    name: 'The Classic',
    category: 'Bottle',
    size: '35cl',
    temp: 'Bring it back',
    price: 600,
    tint: '#072A85',
    image: require('../../assets/images/onboarding/ob4_poster.jpg'),
  },
  {
    id: 'can-original',
    name: 'Blue Can',
    category: 'Cans',
    size: '33cl',
    temp: 'Served cold',
    price: 450,
    tint: '#0B3DB8',
    image: require('../../assets/images/onboarding/ob1_poster.jpg'),
  },
  {
    id: 'pet-original',
    name: 'Big Sip',
    category: 'Plastic',
    size: '50cl',
    temp: 'Served cold',
    price: 500,
    tint: '#0B3DB8',
    image: require('../../assets/images/onboarding/ob3_poster.jpg'),
  },
  {
    id: 'can-max',
    name: 'Black Can Max',
    category: 'Cans',
    size: '33cl',
    temp: 'Zero sugar',
    price: 550,
    tint: '#0A0A10',
    image: require('../../assets/images/onboarding/ob4_cans.jpg'),
  },
  {
    id: 'can-slim',
    name: 'Slim Fizz',
    category: 'Cans',
    size: '25cl',
    temp: 'Served cold',
    price: 550,
    tint: '#E32934',
  },
  {
    id: 'pet-family',
    name: 'Share Size',
    category: 'Plastic',
    size: '1.5L',
    temp: 'Served cold',
    price: 1200,
    tint: '#0B3DB8',
  },
  {
    id: 'pack-six',
    name: 'Six Pack',
    category: 'Pack',
    size: '6 × 33cl',
    temp: 'Cans',
    price: 2600,
    tint: '#0B3DB8',
  },
  {
    id: 'crate-glass',
    name: 'Party Crate',
    category: 'Crates',
    size: '24 × 35cl',
    temp: 'Glass bottles',
    price: 8400,
    tint: '#072A85',
  },
];

export type HeroSlide = {
  id: string;
  title: string;
  cta: string;
  /** Category the button jumps to. */
  category: DrinkCategory;
  media: SlideMedia;
  /** Shows a blank photo slot on the right until `photo` is set. */
  photoSlot?: boolean;
  /** Add a real photo here later: photo: require('../../assets/images/home/hero_person.jpg') */
  photo?: ImageSource;
};

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'moments',
    title: 'Cold. Loud.\nYours.',
    cta: 'Start here',
    category: 'All',
    media: { kind: 'none' },
    photo: require('../../assets/images/home/hero_person.jpg'),
  },
  {
    id: 'pour',
    title: 'Hear the\nfizz',
    cta: 'See the cans',
    category: 'Cans',
    media: {
      kind: 'video',
      source: require('../../assets/videos/onboarding/ob1_pour.mp4'),
      poster: require('../../assets/images/onboarding/ob1_poster.jpg'),
    },
  },
  {
    id: 'ice',
    title: 'Ice first,\nthen bold',
    cta: 'See the glass',
    category: 'Bottle',
    media: { kind: 'image', source: require('../../assets/images/onboarding/ob4_poster.jpg') },
  },
];

export type Moment = {
  id: string;
  caption: string;
  /** Leave undefined for a blank slot. Add: image: require('../../assets/images/home/moment_1.jpg') */
  image?: ImageSource;
};

export const MOMENTS: readonly Moment[] = [
  { id: 'lagos', caption: 'Rooftop o\'clock' },
  { id: 'fizzy', caption: 'Sunday on repeat' },
  { id: 'weekend', caption: 'Match day mood' },
  { id: 'crew', caption: 'After party glow' },
];

export type Promo = {
  id: string;
  eyebrow: string;
  title: string;
  cta: string;
  image?: ImageSource;
  category: DrinkCategory;
};

export const PROMO_CRATES: Promo = {
  id: 'crates',
  eyebrow: 'GAME NIGHT SORTED',
  title: 'Fill the cooler\nbefore they arrive',
  cta: 'Crates start at ₦8,400',
  image: require('../../assets/images/onboarding/ob3_poster.jpg'),
  category: 'Crates',
};

export const PROMO_FAMILY: Promo = {
  id: 'family',
  eyebrow: 'SHARE THE FIZZ',
  title: 'Big bottle energy',
  cta: 'See the big ones',
  image: require('../../assets/images/onboarding/ob4_cans.jpg'),
  category: 'Plastic',
};

/** 1200 becomes ₦1,200. */
export function formatNaira(amount: number): string {
  return '₦' + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
