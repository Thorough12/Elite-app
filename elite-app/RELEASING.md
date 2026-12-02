# Releasing the mobile app

Builds run on GitHub Actions (`.github/workflows/mobile-release.yml`), using `elite-app/fastlane/Fastfile`.

## Run a release
1. GitHub → **Actions** → **Mobile release** → **Run workflow**.
2. Choose `both`, `android` or `ios`. Leave the version boxes blank to bump automatically.
3. Android lands on Google Play **internal testing**; iOS lands in **TestFlight**.
4. After testing on a real phone, promote the release:
   - Google Play Console → Testing → Internal testing → Promote to Production.
   - App Store Connect → the app → add the TestFlight build to a new version → Submit for Review.

Version numbers: the Android version code and iOS build number are always set above what the stores already have.

## One-time setup (repository secrets)
Settings → Secrets and variables → Actions → New repository secret:

| Secret | What it is |
|---|---|
| `PLAY_SERVICE_ACCOUNT_JSON` | Full contents of the Google Play service account JSON key |
| `ASC_KEY_ID` | App Store Connect API key ID |
| `ASC_ISSUER_ID` | App Store Connect issuer ID |
| `ASC_KEY_P8` | Full contents of the downloaded `AuthKey_XXXX.p8` file |
| `APPLE_TEAM_ID` | Apple Developer Team ID of Thorough Complete Inc. |

## Known follow-ups
- The Android upload keystore (`android/app/elite.keystore`) and its passwords are committed to this repo. Reset the upload key in Play Console (Setup → App signing → Request upload key reset), then move signing to secrets.
- `com.facebook.android:facebook-android-sdk:latest.release` is unpinned; pin it if builds start failing unexpectedly.
