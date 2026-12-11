# Pepsi Mobile (Expo, TypeScript)

Raw React Native. Reanimated 4 for all motion (UI thread), Zustand for state, expo-video and expo-image for media.

## Run in the browser (no Android Studio)
```bash
npm install
npx expo start --web
```
Open the link, press F12 then Ctrl+Shift+M for phone view.

## Run on a phone
```bash
npx expo start
```
Scan the QR with Expo Go (must support SDK 58).

## Structure
```
src/
  theme/       colors (50 white, 30 blue, 15 red, 5 black), fonts, springs
  store/       appStore (stage router), authStore (saved session), onboardingStore (page index)
  content/     loading timeline + onboarding slides (all copy and media in one place)
  hooks/       useBootFonts, useReveal
  components/  ui, media, loading, onboarding (small, memoized, reusable)
  screens/     LoadingScreen, OnboardingScreen, AuthScreen, HomeScreen (header + glass tab bar)
```

## Performance notes
- Loading animation is one shared value per element, no JS thread work after mount.
- Onboarding pager is a native ScrollView with a UI thread scroll handler. Parallax and pagination read the same shared value.
- Only the active slide and its neighbours mount video. Only the active slide plays.
- Fonts are imported per weight so only 3 files ship.
- Retune the whole intro from `TIMELINE` in `src/content/loading.ts`.

## Session
The signed in user is saved on the device (`authStore`, AsyncStorage). Reloading or reopening the app opens straight on home. Only `signOut()` clears it. Only name and email are saved, never the password.

## Home shell
White and Pepsi blue home screen, red only as small touches: logo and bag, delivery row with ETA, search, a hero carousel (video, image and a blank photo slot), category chips, product grid, moments row, crates and family banners. Naira prices via `formatNaira`.

Safe area: the root pads the top inset (with a 16px floor on web), so nothing sits under the status bar or camera cutout. `GlassTabBar` floats above the bottom inset and the scroll content leaves room for it. The status bar turns dark on home (`App.tsx`).

`GlassTabBar` is a light frosted bar built on `expo-blur`. On Android the content behind it is wrapped in `BlurTargetView`. Tabs live in `TABS` in `GlassTabBar.tsx`: Home, Browse, Orders, Account. Only Home is built, the other three are empty pages for now.

All home copy, prices, slides and media live in `src/content/home.ts`. Anything without an `image` shows a blank `MediaPlaceholder`.

## Roadmap
Loading, Onboarding, Auth (done), Home screen (done), then product detail, checkout and orders. Stages live in `useAppStore`.
