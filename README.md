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
The signed in user lives in memory only (`authStore`). Every reload or reopen signs out, plays the load screen, then goes on to onboarding and sign in. Nothing about the session is saved on the device, and the old saved copy is cleared on start. Only `signIn()` sets it and `signOut()` clears it.

## Home shell
White and Pepsi blue home screen, red only as small touches: logo and bag, delivery row with ETA, search, a hero carousel (video, image and a blank photo slot), category chips, product grid, moments row, crates and family banners. Naira prices via `formatNaira`.

Safe area: the root pads the top inset (with a 16px floor on web), so nothing sits under the status bar or camera cutout. `GlassTabBar` floats above the bottom inset and the scroll content leaves room for it. The status bar turns dark on home (`App.tsx`).

`GlassTabBar` is a light frosted bar built on `expo-blur`. On Android the content behind it is wrapped in `BlurTargetView`. Tabs live in `TABS` in `GlassTabBar.tsx`: Home, Browse, Orders, Account. Home, Browse and Orders are built. Account is a side panel (`AccountDrawer`): arrow on its edge or the Account tab opens it, 70% wide, above the tab bar.

All home copy, prices, slides and media live in `src/content/home.ts`. Anything without an `image` shows a blank `MediaPlaceholder`.

## Checkout and orders
Bag, then Proceed to checkout, then Order placed, recorded in the Orders tab.

- `LocationPicker` (search, current location, pinned map, rider landmark) opens from the home delivery row, the bag, and checkout. The choice is saved in `locationStore`.
- `CheckoutFlow` reviews address and payment method (card, bank transfer, USSD, pay on delivery). Card goes to card details, then a 6 digit code. Transfer and USSD show pay instructions. Every path ends on Order placed.
- `orderStore` saves each order on the device. `OrdersScreen` lists them with a tracking sheet. Until a backend sends status, the stage follows the clock (`stageIndexFor`).
- Delivery is free from ₦3,000, otherwise ₦500 (`content/checkout.ts`).

Demo placeholders to replace when the backend lands: the map is drawn art (`MapArt`), places are a fixed list, the code step accepts any 6 digits, and transfer and USSD details are sample values. Card numbers are never stored. Use the payment provider's hosted fields (Paystack, Flutterwave) instead of collecting cards ourselves.

## Roadmap
Loading, Onboarding, Auth (done), Home screen (done), then product detail. Checkout and orders (done). Stages live in `useAppStore`.
