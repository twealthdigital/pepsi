import type { ImageSource } from 'expo-image';
import type { VideoSource } from 'expo-video';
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
    image: require('../../assets/images/products/product_bottle.jpg'),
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
    image: require('../../assets/images/products/product_can.jpg'),
  },
  {
    id: 'pet-family',
    name: 'Share Size',
    category: 'Plastic',
    size: '1.5L',
    temp: 'Served cold',
    price: 1200,
    tint: '#0B3DB8',
    image: require('../../assets/images/products/product_plastic.jpg'),
  },
  {
    id: 'pack-six',
    name: 'Six Pack',
    category: 'Pack',
    size: '6 × 33cl',
    temp: 'Cans',
    price: 2600,
    tint: '#0B3DB8',
    image: require('../../assets/images/products/product_pack.jpg'),
  },
  {
    id: 'crate-glass',
    name: 'Party Crate',
    category: 'Crates',
    size: '24 × 35cl',
    temp: 'Glass bottles',
    price: 8400,
    tint: '#072A85',
    image: require('../../assets/images/products/product_crate.jpg'),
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
  /** Short line on the tile. */
  caption: string;
  /** Big line in the story. */
  title: string;
  /** Small line under the title in the story. */
  sub: string;
  /** Label on the story button. */
  cta: string;
  /** Category the story button jumps to. */
  category: DrinkCategory;
  /** How long the story stays up, in ms. Videos are 8s clips. */
  duration: number;
  /** Image or video shown full screen in the story. */
  media: Exclude<SlideMedia, { kind: 'none' }>;
  /** Picture on the tile. For a video this is its first frame. */
  thumb: ImageSource;
};

export const MOMENTS: readonly Moment[] = [
  {
    id: 'skate',
    caption: 'Ride the cold',
    title: 'Cold on the move',
    sub: 'Ice cold, wherever the day takes you',
    cta: 'Shop Pepsi',
    category: 'Cans',
    duration: 5000,
    media: { kind: 'image', source: require('../../assets/stories/story_skate.jpg') },
    thumb: require('../../assets/stories/story_skate.jpg'),
  },
  {
    id: 'sip',
    caption: 'Sip it loud',
    title: 'Sip it loud',
    sub: 'Cold, bold and made for the moment',
    cta: 'Shop Pepsi',
    category: 'Cans',
    duration: 5000,
    media: { kind: 'image', source: require('../../assets/stories/story_sip.jpg') },
    thumb: require('../../assets/stories/story_sip.jpg'),
  },
  {
    id: 'dance',
    caption: 'Dance floor mood',
    title: 'Pepsi on the floor',
    sub: 'One can in, the whole room moving',
    cta: 'Shop Pepsi',
    category: 'All',
    duration: 8000,
    media: {
      kind: 'video',
      source: require('../../assets/stories/story_dance.mp4'),
      poster: require('../../assets/stories/story_dance_poster.jpg'),
    },
    thumb: require('../../assets/stories/story_dance_poster.jpg'),
  },
  {
    id: 'night',
    caption: 'After party glow',
    title: 'Zero sugar, full glow',
    sub: 'The night is young, keep it cold',
    cta: 'Shop Pepsi',
    category: 'Cans',
    duration: 8000,
    media: {
      kind: 'video',
      source: require('../../assets/stories/story_night.mp4'),
      poster: require('../../assets/stories/story_night_poster.jpg'),
    },
    thumb: require('../../assets/stories/story_night_poster.jpg'),
  },
];

export type Promo = {
  id: string;
  eyebrow: string;
  title: string;
  cta: string;
  image?: ImageSource;
  category: DrinkCategory;
};

export type PromoVideo = {
  id: string;
  eyebrow: string;
  title: string;
  cta: string;
  category: DrinkCategory;
  source: VideoSource;
  /** First frame, shown until the video starts. */
  poster: ImageSource;
};

export const PROMO_SALE: PromoVideo = {
  id: 'sale',
  eyebrow: 'SALE THIS WEEK',
  title: 'Six cans,\none cold deal',
  cta: 'Six packs from ₦2,600',
  category: 'Pack',
  source: require('../../assets/stories/promo_sale.mp4'),
  poster: require('../../assets/stories/promo_sale_poster.jpg'),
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
