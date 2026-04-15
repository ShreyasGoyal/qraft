# qraft

A fancy QR code generator built with React Native + Expo (SDK 54).

Free tier:
- Generate QR codes from URLs, text, Wi-Fi, contact cards, email, phone, SMS
- Customize foreground/background colors, dot styles, corner styles, center logo
- Scan QR codes with the camera
- Save / share as PNG

Pro tier ($2.99/mo or $19.99/yr via RevenueCat):
- No ads, no watermark
- PDF export (and SVG via the same SVG ref pipeline)
- Batch generation
- Frame templates (Scan Me, banners…)
- Unlimited history + brand presets

Monetization:
- AdMob banner on tab screens + interstitial after every Nth generation (capped to 1 per 90s)
- RevenueCat removes both, unlocks Pro features

## Project layout

```
app/                 expo-router routes
  (tabs)/            Generate, Scan, Library, Settings
  editor/[type].tsx  Editor for any QR content type
  pro.tsx            Paywall (modal)
  batch.tsx          Pro: batch generate
src/
  components/        UI primitives + QRPreview, pickers, AdBanner, ProBadge
  lib/qr/            Pure encoders + decoder (unit tested)
  lib/storage/       MMKV + Zustand stores (history, presets)
  lib/export/        PNG / SVG / PDF export pipelines
  lib/ads.ts         AdMob init + interstitial manager (Pro-aware)
  lib/purchases.ts   RevenueCat client
  lib/useProStatus.ts Single Pro-state hook (use everywhere for gating)
  theme/             Colors, spacing, typography
  constants/         App-wide constants and config plumbing
```

## Getting started

```bash
npm install
cp .env.example .env   # fill in keys when you have them
npx expo prebuild      # creates ios/ and android/ folders
npm run ios            # or: npm run android
```

Ads and IAP **don't work in Expo Go** — you need a dev client (`npm run ios` /
`npm run android` after `prebuild`, or `eas build --profile development`).

## Testing

```bash
npm test
```

Encoder/decoder logic is unit tested under `src/lib/qr/__tests__`.

## Deploying

1. Set up a [RevenueCat](https://app.revenuecat.com) project, create an
   entitlement called `pro`, attach a monthly + annual product, and add the
   API keys to EAS secrets (`RC_IOS_KEY`, `RC_ANDROID_KEY`).
2. Set up [AdMob](https://admob.google.com), create banner + interstitial ad
   units, and add their IDs as EAS secrets.
3. `eas build --profile production --platform all`
4. `eas submit --platform all`
