/**
 * Google / Apple sign in hand off. Rolling spinner on the button, white fade with the breathing logo,
 * then a bubble wave climbs from the bottom and sweeps the cover off so home is revealed underneath.
 * Retune the whole thing from here.
 */
export const HANDOFF = {
  /** Spinner rolling on the tapped button before the cover starts to fade in. */
  spinner: 1100,
  /** White fade in. Home is mounted behind it the moment it is fully white. */
  fade: 520,
  /** Logo breathes on the white while home warms up behind it. */
  hold: 1300,
  /** Bubble wave from the bottom edge to past the top edge. */
  wave: 1350,
  /** Logo breathing, one in or out. */
  breath: 950,
  /** How far the foam hangs below the white sheet, so the sheet clears the top fully. */
  edge: 110,
} as const;

const rand = (seed: number) => {
  const v = Math.sin(seed * 9301 + 49297) * 233280;
  return v - Math.floor(v);
};

export type FoamSpec = {
  id: number;
  /** Center x in px. */
  x: number;
  size: number;
  /** How far below the sheet's bottom edge the center sits. */
  drop: number;
  /** Extra lead (positive) or lag (negative) in px mid wave, so the edge ripples. Settles to 0 at both ends. */
  amp: number;
};

/** Two rows of overlapping bubbles hanging off the bottom of the white sheet. */
export function makeFoam(width: number): FoamSpec[] {
  const out: FoamSpec[] = [];
  let id = 0;
  for (let x = -12; x < width + 40; ) {
    const size = 46 + rand(id + 3) * 38;
    out.push({ id: id++, x, size, drop: 0, amp: (rand(id + 9) - 0.35) * 90 });
    x += size * 0.62;
  }
  for (let x = 14; x < width + 40; ) {
    const size = 26 + rand(id + 5) * 24;
    out.push({ id: id++, x, size, drop: 20, amp: (rand(id + 11) - 0.3) * 120 });
    x += size * 0.9;
  }
  return out;
}

export type LooseSpec = {
  id: number;
  /** 0..1 across the screen. */
  x: number;
  size: number;
  color: 'white' | 'red' | 'blue';
  /** Wave progress at which it lets go from the bottom. */
  start: number;
  wobble: number;
};

/** Loose fizz that races ahead of the wave. Same red and white mix as the first loading screen, plus a little blue. */
export const LOOSE: readonly LooseSpec[] = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: 0.05 + rand(i + 2) * 0.9,
  size: 10 + Math.round(rand(i + 8) * 38),
  color: i % 3 === 0 ? 'red' : i % 3 === 1 ? 'white' : 'blue',
  start: rand(i + 14) * 0.32,
  wobble: 8 + rand(i + 23) * 20,
}));
