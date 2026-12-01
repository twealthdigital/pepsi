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
  store/       appStore (stage router), onboardingStore (page index)
  content/     loading timeline + onboarding slides (all copy and media in one place)
  hooks/       useBootFonts, useReveal
  components/  ui, media, loading, onboarding (small, memoized, reusable)
  screens/     LoadingScreen, OnboardingScreen, AuthScreen (placeholder)
```

## Performance notes
- Loading animation is one shared value per element, no JS thread work after mount.
- Onboarding pager is a native ScrollView with a UI thread scroll handler. Parallax and pagination read the same shared value.
- Only the active slide and its neighbours mount video. Only the active slide plays.
- Fonts are imported per weight so only 3 files ship.
- Retune the whole intro from `TIMELINE` in `src/content/loading.ts`.

## Roadmap
Loading, Onboarding (done) then Auth, Home. Stages live in `useAppStore`.
