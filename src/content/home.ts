import type { ImageSource } from 'expo-image';
import type { SlideMedia } from './onboarding';

/** Placeholder address and ETA for the delivery row. Wire to real data later. */
export const DELIVERY = { address: 'Lekki Phase 1, Lagos', eta: '20 min' } as const;

export type DrinkCategory = 'All' | 'Glass' | 'Cans' | 'PET' | 'Crates';

export const DRINK_CATEGORIES: readonly DrinkCategory[] = ['All', 'Glass', 'Cans', 'PET', 'Crates'];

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
    name: 'Original Glass',
    category: 'Glass',
    size: '35cl',
    temp: 'Returnable',
    price: 600,
    tint: '#072A85',
    image: require('../../assets/images/onboarding/ob4_poster.jpg'),
  },
  {
    id: 'can-original',
    name: 'Original Can',
    category: 'Cans',
    size: '33cl',
    temp: 'Ice cold',
    price: 450,
    tint: '#0B3DB8',
    image: require('../../assets/images/onboarding/ob1_poster.jpg'),
  },
  {
    id: 'pet-original',
    name: 'Original PET',
    category: 'PET',
    size: '50cl',
    temp: 'Ice cold',
    price: 500,
    tint: '#0B3DB8',
    image: require('../../assets/images/onboarding/ob3_poster.jpg'),
  },
  {
    id: 'can-max',
    name: 'Max Can',
    category: 'Cans',
    size: '33cl',
    temp: 'Zero sugar',
    price: 550,
    tint: '#0A0A10',
    image: require('../../assets/images/onboarding/ob4_cans.jpg'),
  },
  {
    id: 'can-slim',
    name: 'Slim Can',
    category: 'Cans',
    size: '25cl',
    temp: 'Ice cold',
    price: 550,
    tint: '#E32934',
  },
  {
    id: 'pet-family',
    name: 'Family PET',
    category: 'PET',
    size: '1.5L',
    temp: 'Ice cold',
    price: 1200,
    tint: '#0B3DB8',
  },
  {
    id: 'crate-glass',
    name: 'Original Crate',
    category: 'Crates',
    size: '24 × 35cl',
    temp: 'Glass',
    price: 8400,
    tint: '#072A85',
  },
];

export type HeroSlide = {
  id: string;
  tag: string;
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
    tag: 'FREE DELIVERY',
    title: 'Real good\nmoments',
    cta: 'Order now',
    category: 'All',
    media: { kind: 'none' },
    photoSlot: true,
  },
  {
    id: 'pour',
    tag: 'ICE COLD',
    title: 'Crack it\nopen',
    cta: 'Grab a can',
    category: 'Cans',
    media: {
      kind: 'video',
      source: require('../../assets/videos/onboarding/ob1_pour.mp4'),
      poster: require('../../assets/images/onboarding/ob1_poster.jpg'),
    },
  },
  {
    id: 'ice',
    tag: 'OVER ICE',
    title: 'Pour the\nbold',
    cta: 'Shop glass',
    category: 'Glass',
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
  { id: 'lagos', caption: 'Lagos state of mind' },
  { id: 'fizzy', caption: 'Stay fizzy' },
  { id: 'weekend', caption: 'Weekend energy' },
  { id: 'crew', caption: 'Bring the crew' },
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
  eyebrow: 'PARTY READY',
  title: 'Stock up\nfor the weekend',
  cta: 'Crates from ₦8,400',
  image: require('../../assets/images/onboarding/ob3_poster.jpg'),
  category: 'Crates',
};

export const PROMO_FAMILY: Promo = {
  id: 'family',
  eyebrow: '1.5L AND 2L',
  title: 'Family size',
  cta: 'Shop big bottles',
  image: require('../../assets/images/onboarding/ob4_cans.jpg'),
  category: 'PET',
};

/** 1200 becomes ₦1,200. */
export function formatNaira(amount: number): string {
  return '₦' + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
