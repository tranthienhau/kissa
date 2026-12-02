# Kissa - Source Brief

## Title
Kissa - vertical short-drama streaming app

## Description
Kissa is a mobile app for watching short vertical drama series. Each series is split into 1 to 1:30 minute episodes that play full screen; viewers swipe up for the next one. The first 10 episodes of every series are free. After that an episode is unlocked with coins (30 per episode), a short rewarded ad (3 per day) or a VIP subscription that opens everything. Coins come from store packs, a 7-day check-in streak and rewarded ads. The audience is mainly women aged 30 to 60 in India and the South Asian diaspora, so the app keeps screens simple, turns Large text on by default, puts text over video on dark bubbles and offers English / Hindi labels.

## Store links
Not yet published (proof of concept).

## Platform
Android demo, iOS-ready codebase (Expo / React Native, one codebase for both).

## Category
Entertainment / video streaming.

## Features
- Vertical swipe player with like, save, share and an episode grid (free, playing, unlocked, locked)
- First 10 episodes free, then an unlock sheet: 30 coins, rewarded ad or VIP; optional auto-unlock while swiping
- Rewarded ad reward granted only after a signed server callback verifies; replayed tokens are rejected
- Coin store (6 packs with bonus coins) and VIP paywall (weekly, monthly, yearly) through store billing, with restore
- Rewards: daily check-in streak (5 to 40 coins), ads for coins (5 per day), daily tasks
- Home with genre chips, featured series, continue watching and trending; series detail; search
- My List with saved and history tabs and an empty state
- Profile with wallet, VIP status, language, Large text and new-episode alerts

## Tech stack
- Expo (React Native) + TypeScript, expo-router, Zustand, Kumbh Sans / Anton, Feather icons
- Money rules in `src/logic/ledger.ts` (unit tested with `node --test`), written to move into a Supabase Edge Function over Postgres
- Stack reason: the job names Expo (React Native) + TypeScript as the preferred mobile stack (one codebase for iOS and Android), so the POC uses it; Zustand for state as the account's default.

## Industry
Media and entertainment (short-form drama / OTT).

## Metrics
Unpublished POC, no usage numbers. Stated targets from the brief: fast on mid-range Android phones, web version taking payments by day 5, both store apps submitted by day 16, live by about day 21.

## Research notes
- Verified in this POC: the swipe player, free / locked episode logic, coin unlocks, the signed ad-reward check and its daily limit, idempotent store receipts, VIP expiry and the check-in streak all run on device and are covered by unit tests; screens are captured from the running app on an Android emulator.
- Mocked: video playback (episode stills with a running clock stand in for Mux signed HLS), store billing (RevenueCat over Google Play / App Store), rewarded ads (AppLovin MAX with AdMob and a server-to-server callback), sign-in (Supabase Auth phone OTP), push (Expo Notifications), analytics (PostHog).
- Next steps: Supabase schema (series, episodes, unlocks, ledger, receipts) with row-level security; Edge Functions for the RevenueCat webhook and the ad SSV callback; Mux upload of the delivered MP4s with signed playback; Next.js web version with Stripe Checkout and an admin panel for series, episodes, prices and free-episode counts; full Hindi string table.
- Design QA (screenshots from the emulator): 95 / 100, grade A, no Critical. Fixed before the final capture: the FREE label on episode tiles (9 px to 12 px), the ad-progress chip squeezing the reward card title, one-line poster titles. Known Minor: the last row of coin packs sits under the sticky buy bar until you scroll.
- Known issue (Android capture only): elevation shadows made the CI emulator exit, so Android cards use a 1 px border; iOS keeps the soft shadow.
