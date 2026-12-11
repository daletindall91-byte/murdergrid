# MurderGrid for Android (Google Play)

The `android/` folder is a native Android project (Capacitor) that wraps the
game. App id: `com.murdergrid.app` — change it in `capacitor.config.ts` and
`android/app/build.gradle` **before** your first Play upload; it can never
change afterwards.

## Build on your own computer

1. Install [Android Studio](https://developer.android.com/studio) (includes the SDK and Java).
2. In this folder: `npm install`, then `npm run android:sync`.
3. `npm run android:open` opens the project in Android Studio. Press ▶ to run it
   on an emulator or a phone (USB debugging on).

After changing the game, run `npm run android:sync` again.

## Publish on Google Play

1. Create a Google Play developer account (one-off US$25): https://play.google.com/console
2. Create an upload key (keep it and its passwords safe — you need it for every update):
   `keytool -genkey -v -keystore murdergrid-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`
3. In Android Studio: Build → Generate Signed App Bundle → Android App Bundle →
   choose the keystore → release. This produces `app-release.aab`.
4. In Play Console: Create app → fill in the store listing (description,
   512×512 icon — use `assets/icon-only.png` scaled, a 1024×500 feature
   graphic, at least 2 phone screenshots), content rating questionnaire,
   "Data safety" (the game collects no data), target audience, and a privacy
   policy URL.
5. Upload the `.aab` to a testing track first (Internal testing is instant),
   then promote to Production and send for review.

New personal developer accounts must run a closed test with at least 12
testers for 14 days before production access is granted.

To publish an update: raise `versionCode` (and `versionName`) in
`android/app/build.gradle`, rebuild the bundle, upload it as a new release.
