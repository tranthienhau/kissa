# Kissa - vertical short-drama streaming app

Swipe through 1 to 1:30 minute drama episodes, watch the first 10 free, then unlock the rest with coins, a rewarded ad or a VIP subscription. Built for viewers in India and the South Asian diaspora: simple screens, large readable text and an English / Hindi switch.

## Demo

![Android demo](screenshots/demo.gif)

Captured on an Android emulator. The same codebase builds for iOS.

The walkthrough: continue a series at episode 10, swipe into episode 11 (locked), unlock it with a rewarded ad that the server verifies, swipe again and unlock episode 12 with 30 coins, open the episode grid, then claim the daily check-in.

## Screenshots

| Welcome | Home | Series | Player |
|---|---|---|---|
| ![Welcome](screenshots/01-welcome.png) | ![Home](screenshots/02-home.png) | ![Series detail](screenshots/03-series-detail.png) | ![Player](screenshots/04-player.png) |

| Episodes | Unlock | Coin store | Rewards |
|---|---|---|---|
| ![Episodes](screenshots/05-episodes.png) | ![Unlock](screenshots/06-unlock.png) | ![Coin store](screenshots/07-coin-store.png) | ![Rewards](screenshots/08-rewards.png) |

| My List | Profile | VIP |
|---|---|---|
| ![My List](screenshots/09-my-list.png) | ![Profile](screenshots/10-profile.png) | ![VIP](screenshots/11-vip.png) |

## What it shows

- **Vertical swipe player**: one episode per full screen, swipe up for the next, running clock and progress bar, caption bubble, like / save / share / episodes rail.
- **Free then paid**: episodes 1 to 10 are free on every series; landing on a locked episode opens the unlock sheet (or unlocks it straight away with coins when auto-unlock is on).
- **Three ways to unlock**: 30 coins, a short rewarded ad (3 per day) or VIP. The ad reward only lands after the ad network's signed server callback verifies.
- **Coin store and VIP**: six coin packs with bonus coins and weekly / monthly / yearly VIP plans, all through store billing.
- **Rewards**: 7-day check-in streak (5 up to 40 coins), rewarded ads for coins (5 per day), daily tasks.
- **Library**: home with genre chips, featured series, continue watching and trending; series detail; search; My List with saved / history and an empty state.
- **Reading comfort**: Large text on by default, English / Hindi labels, 48 pt tap targets, text over video always on a dark bubble.

## App flow

```mermaid
flowchart TD
  W[Welcome: pick English or Hindi] --> H[Home]
  H --> S[Series detail]
  H --> C[Continue watching]
  H --> Q[Search]
  S --> P[Player: swipe episodes]
  C --> P
  P -->|EP 1 to 10| P
  P -->|EP 11+ locked| U{Unlock sheet}
  U -->|30 coins| L[(Ledger: spend coins)]
  U -->|Rewarded ad| A[Ad finishes] --> V[Signed server callback] --> L
  U -->|Join VIP| VIP[VIP paywall] --> R[Store receipt / webhook] --> L
  U -->|Not enough coins| CS[Coin store] --> R
  L -->|unlocked| P
  P --> E[Episodes grid]
  H --> RW[Rewards: check-in, ads for coins]
  RW --> L
  H --> ML[My List] --> S
  H --> PR[Profile: wallet, VIP, language, large text]
```

## Architecture

```
src/
  app/                  expo-router screens: welcome, (tabs) home / rewards / my-list / profile,
                        search, series/[id], watch/[id], coins, vip
  features/player/      EpisodePage, EpisodesSheet, UnlockSheet
  logic/ledger.ts       money rules: free episodes, coin unlocks, signed ad rewards,
                        store receipts, VIP expiry, check-in streak (unit tested)
  store/                Zustand store over the ledger + saved list, progress, settings
  data/                 series catalog and bundled images
  components/           tokens-based UI kit (buttons, coin pill, chips, poster, sheet, tab bar)
design/                 Stitch screens (HTML), DESIGN.md, brief, logo
```

- **Money rules live in one place.** `logic/ledger.ts` is written the way the backend applies them (Supabase Edge Function over Postgres): the app never changes a balance itself; every coin, unlock and VIP change goes through a function that takes a store receipt or a signed ad callback, and each is idempotent (a replayed receipt or ad token is rejected).
- **Mocked here, real in production**: the player shows the episode still with a running clock where Mux signed HLS playback goes; purchases simulate RevenueCat over Google Play / App Store; the rewarded ad simulates AppLovin MAX with its server-to-server reward callback.
- Expo (React Native) + TypeScript, expo-router, Zustand, Kumbh Sans / Anton fonts, Feather icons.

## Run

```sh
npm ci
npx expo start          # press a for Android, i for iOS
npm test                # ledger unit tests
npm run typecheck
```
