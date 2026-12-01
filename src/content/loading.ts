export const BRAND_LETTERS = ['P', 'E', 'P', 'S', 'I'] as const;
export const TAGLINE = 'POP THE DAY OPEN';

export type BubbleSpec = {
  id: number;
  x: number; // 0..1 across the screen
  size: number;
  color: 'white' | 'red';
  delay: number;
  duration: number;
  wobble: number;
};

// Deterministic pseudo random so renders are stable and testable.
const rand = (seed: number) => {
  const v = Math.sin(seed * 9301 + 49297) * 233280;
  return v - Math.floor(v);
};

export const BUBBLES: readonly BubbleSpec[] = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  x: 0.06 + rand(i + 1) * 0.88,
  size: 12 + Math.round(rand(i + 7) * 40),
  color: i % 4 === 0 ? 'red' : 'white',
  delay: Math.round(rand(i + 13) * 700),
  duration: 1300 + Math.round(rand(i + 21) * 800),
  wobble: 10 + rand(i + 31) * 22,
}));

// Master timeline in ms. One place to retune the whole animation.
export const TIMELINE = {
  dotPop: 0,
  swell: 350,
  bubbles: 950,
  letters: 1050,
  letterStagger: 95,
  tagline: 1750,
  redWipe: 2350,
  whiteWipe: 2750,
  end: 3300,
} as const;
