# How the screenshots and demo GIF are made

The PNGs in `screenshots/` and `screenshots/demo.gif` come from the real app running on an Android emulator, not from mockups.

## On GitHub Actions (default)

```sh
gh workflow run capture.yml -R tranthienhau/kissa --ref main
gh run watch <run-id> -R tranthienhau/kissa --exit-status
gh run download <run-id> -R tranthienhau/kissa -n capture -D capture-tmp/artifact
```

`.github/workflows/capture.yml` (manual dispatch only):

1. `npm ci`, then `expo prebuild` + `./gradlew assembleRelease` for x86_64: production JS, no Metro, no dev menu.
2. Boots a Pixel 6 emulator (API 34) with KVM via `reactivecircus/android-emulator-runner`.
3. Runs `.github/scripts/capture-emulator.sh expo`:
   - installs the APK, warm-up launch, then `maestro test .maestro/screenshots.yaml` (real taps on testIDs, one `takeScreenshot` per key screen);
   - `maestro test .maestro/demo.yaml`, which records itself (`startRecording` / `stopRecording`) once the welcome screen is up;
   - converts the recording to a GIF with an ffmpeg palette pass (12 fps, 300 px wide);
   - fails the run if there are fewer than 3 PNGs or no GIF.
4. Uploads the `capture` artifact (PNGs + GIF) and a `maestro-debug` artifact. The workflow never commits; the files are committed by hand after a look.

## Locally (Linux with KVM or a Mac)

```sh
npx expo prebuild --platform android --no-install
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=x86_64 && cd ..
emulator -avd <avd> -no-window -gpu swiftshader_indirect &
adb wait-for-device
APP_ID=com.kissa.app bash .github/scripts/capture-emulator.sh expo
```

## Notes

- The player clock ticks every second, so every Maestro step on the player sets `waitToSettleTimeoutMs: 1500`.
- Android elevation shadows made the CI emulator (swiftshader) exit as soon as Home rendered, so Android cards use a 1 px border instead; iOS keeps the shadow.
- Demo swipes drag from 85% to 10% of the height; a default centre swipe did not move the pager.
- The demo resumes "The Bride Who Came Back" at episode 10 (seeded progress), so one swipe reaches the first locked episode.
