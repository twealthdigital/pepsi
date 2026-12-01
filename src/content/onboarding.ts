import type { ImageSource } from 'expo-image';
import type { VideoSource } from 'expo-video';

export type SlideMedia =
  | { kind: 'video'; source: VideoSource; poster: ImageSource }
  | { kind: 'image'; source: ImageSource }
  | { kind: 'none' };

export type CtaColor = 'blue' | 'red';

export type OnboardingSlideData = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  ctaColor: CtaColor;
  /** Full screen solid background for text led slides. */
  background?: 'blue';
  media: SlideMedia;
  /** Giant stacked words for text led slides. */
  headline?: readonly string[];
};

// Swap these files in assets/ with the real ones. Names are listed in ASSETS.md.
export const onboardingSlides: readonly OnboardingSlideData[] = [
  {
    id: 'pour',
    eyebrow: 'WELCOME',
    title: 'Crack it open',
    body: 'Cold, loud and ready. Your next pop is one tap away.',
    cta: 'Next',
    ctaColor: 'blue',
    media: {
      kind: 'video',
      source: require('../../assets/videos/onboarding/ob1_pour.mp4'),
      poster: require('../../assets/images/onboarding/ob1_poster.jpg'),
    },
  },
  {
    id: 'type',
    eyebrow: 'THE VIBE',
    title: 'Made to be shared',
    body: 'Drops, rewards and bold flavours, all in one pocket.',
    cta: 'Next',
    ctaColor: 'red',
    background: 'blue',
    media: { kind: 'image', source: require('../../assets/images/onboarding/ob4_cans.jpg') },
    headline: ['BIG', 'FIZZ', 'ENERGY'],
  },
  {
    id: 'crowd',
    eyebrow: 'EVERY MOMENT',
    title: 'Where the fun is',
    body: 'Find events, deals and spots near you, and bring the crew.',
    cta: 'Next',
    ctaColor: 'blue',
    media: {
      kind: 'video',
      source: require('../../assets/videos/onboarding/ob3_crowd.mp4'),
      poster: require('../../assets/images/onboarding/ob3_poster.jpg'),
    },
  },
  {
    id: 'cans',
    eyebrow: 'READY',
    title: 'Pick your pop',
    body: 'Classic, Zero Sugar, Wild Cherry and more. Let us get you in.',
    cta: "Let's go",
    ctaColor: 'red',
    media: {
      kind: 'video',
      source: require('../../assets/videos/onboarding/ob4_finale.mp4'),
      poster: require('../../assets/images/onboarding/ob4_poster.jpg'),
    },
  },
];
