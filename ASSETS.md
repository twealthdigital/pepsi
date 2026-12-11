# Assets to add

Replace the placeholder files below. Keep the exact filenames and nothing else needs to change.
All media is portrait 9:16 (1080 x 1920). Media fills edge to edge with cover, so keep the subject centered.

## Videos (assets/videos/onboarding/)
| File | What to find | Spec |
|---|---|---|
| ob1_pour.mp4 | Slow motion cold can being cracked open, fizz and ice, blue and red color grade | mp4, H.264, no audio, 5 to 8s seamless loop, under 6 MB |
| ob3_crowd.mp4 | Friends laughing with cans at a rooftop party, street or concert, energetic and bright | mp4, H.264, no audio, 5 to 8s seamless loop, under 6 MB |
| ob4_finale.mp4 | Last slide. Cans being poured or clinking with ice, bold blue and red, celebratory | mp4, H.264, no audio, 5 to 8s seamless loop, under 6 MB |

## Images (assets/images/onboarding/)
| File | What to find | Spec |
|---|---|---|
| ob1_poster.jpg | First frame of ob1_pour.mp4. Shown while the video loads | jpg, 1080 x 1920 |
| ob3_poster.jpg | First frame of ob3_crowd.mp4 | jpg, 1080 x 1920 |
| ob4_poster.jpg | First frame of ob4_finale.mp4 | jpg, 1080 x 1920 |
| ob4_cans.jpg | Slide 2 background behind BIG FIZZ ENERGY | jpg, 1080 x 1920, under 500 KB |

Tip: the bottom 38% of each screen is covered by the white sheet, so keep the key subject in the top 60%.

## Home screen photos (assets/images/home/)
Blank slots show until these are added. Drop the file in, then set `image` (or `photo`) with a `require()` in `src/content/home.ts`.
| Slot | Where | Spec |
|---|---|---|
| hero_person.jpg | `HERO_SLIDES[0].photo` | Added. Wide photo, subject on the right, fades under a blue shade on the left |
| Product shots | `COLD_DRINKS` entries without `image` | Added for can, 1.5L plastic, six pack, crate and glass bottle in `assets/images/products/` (square jpg, about 640 px) |

## Stories (assets/stories/)
The "Vibes on tap" tiles open as stories. Text, order and button targets live in `MOMENTS` in `src/content/home.ts`.
| File | Used by | Spec |
|---|---|---|
| story_skate.jpg, story_sip.jpg | Image stories and their tiles | jpg, 720 px wide, under 60 KB |
| story_dance.mp4, story_night.mp4 | Video stories | mp4, H.264, no audio, 720 x 960, 8 s, under 1 MB each |
| story_dance_poster.jpg, story_night_poster.jpg | Tile picture and loading frame for the videos | jpg, 540 px wide, first frame of the video |
| promo_sale.mp4, promo_sale_poster.jpg | "Six pack sale" banner above "Stock the cooler" (`PROMO_SALE` in `src/content/home.ts`) | mp4, H.264, no audio, 480 x 854, 6 s, under 700 KB, plus first-frame jpg |
