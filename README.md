# Cashier

Cashier is an offline order calculator and daily sales log for one cashier on an Android phone or tablet. It uses euros and records Cash or ATM payments received separately. The catalog and confirmed sales are stored in SQLite on the device.

## Install and use on Android

Cashier 1.0.0 requires Android 7.0 (API 24) or later. The signed release APK supports ARM64, 32-bit ARM, and x86_64 devices.

1. Get the signed Cashier APK from the person deploying the app. This repository contains the source code. The APK is built separately.
2. Open the APK on your Android device and tap **Install**. If prompted, grant **Allow from this source** to the browser or file manager that opened the APK. You can turn that permission off after installation. [Google’s Android installation instructions](https://support.google.com/pixelphone/answer/7391672?hl=en)
3. Open **cashier-app**. The first launch starts with an empty catalog. Open **Catalog**, add a category, then add a product. Enter prices such as `2.50` or `2,50`.
4. Tap a product once to add one unit. Double-tap it to enter a quantity. On a phone, tap **Open order** to review the order. The order stays beside the menu on a wide display.
5. After receiving payment, select **Cash** or **ATM**, review the amount, and tap **Confirm** to save. **Stats** shows today’s sales by payment method and product, using the device’s local date.

Install updates over the existing app using the same package ID and compatible signing key to keep the catalog and sales. Uninstalling or clearing app storage removes the local data. Unfinished orders are kept in memory and disappear when the app is fully closed.

## Development

Use Node.js 24 and npm to match the verified Windows setup. Expo SDK 58 requires Node.js 22.13 or later. [Expo SDK 58 version reference](https://docs.expo.dev/versions/v58.0.0/)

```sh
git clone https://github.com/DanielJesus1189/cashier-app.git
cd cashier-app
npm ci
npx tsc --noEmit
```

### Browser preview

```sh
npm run web
```

Open the localhost URL printed by Expo and use the browser’s responsive tools to inspect phone and tablet layouts. Metro serves the SQLite WebAssembly asset and sets the cross-origin isolation headers. The browser has its own local database, separate from the Android installation. [Expo SQLite web setup](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/#web)

### Android development

Install a JDK and the Android SDK, including ADB. The verified build used JDK 24, Android SDK Platform 37.0, Build Tools 37.0.0, NDK 27.1.12297006, and CMake 3.22.1. Set `JAVA_HOME` and `ANDROID_HOME`, and add the SDK’s `platform-tools` directory to your `PATH`. Start an Android emulator or connect a device with USB debugging enabled. [Expo Android environment setup](https://docs.expo.dev/get-started/set-up-your-environment/?device=simulated&platform=android)

The release package ID in [app.json](app.json) is `com.danieljesus1189.cashier`. For a disposable development install, use a separate package ID in a local copy of the project.

```sh
adb devices
npx expo run:android
```

For later JavaScript-only changes, run `npm start` and reopen the development app. Rebuild when changing native dependencies or Android app configuration. Generated native folders are ignored by Git.

Cashier screens live in [src/features/cashier](src/features/cashier), catalog editing in [src/features/catalog](src/features/catalog), reporting in [src/features/statistics](src/features/statistics), and SQLite access in [src/database](src/database).

## Build and deploy Android

### Build a standalone APK for local testing

Set the Android package ID before generating native files. Use a separate test ID to keep the test database isolated from a working installation.

```powershell
npm ci
npx tsc --noEmit
npx expo prebuild --platform android --no-install
Set-Location android
.\gradlew.bat :app:assembleRelease
Set-Location ..
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

On macOS or Linux, use `./gradlew` in place of `.\gradlew.bat`. To reproduce the emulator-only build, append `"-PreactNativeArchitectures=x86_64"` to the Gradle command. Leave that override off when building for a mix of phone and tablet architectures. The generated release configuration uses debug signing by default and is suitable for local testing. [Expo guide to installable Android APKs](https://docs.expo.dev/build-reference/apk/)

### Build for end users

1. Set a stable production value for `expo.android.package` in `app.json`. Set `expo.version` for the display version and increment `expo.android.versionCode` for each release.
2. Generate the Android project with the prebuild command above. Create or reuse the appropriate release or upload keystore and configure the Gradle `release` build type to use it. Store signing secrets outside the repository. Generated Gradle edits may need to be reapplied after regenerating the Android project. [Expo Android release signing guide](https://docs.expo.dev/guides/local-app-production/#create-a-release-build-locally)
3. From `android/`, run the Gradle wrapper with `:app:assembleRelease` for a signed APK. The result is `android/app/build/outputs/apk/release/app-release.apk`. Share it through your approved distribution channel.
4. For Google Play, run the wrapper with `:app:bundleRelease` for `android/app/build/outputs/bundle/release/app-release.aab`. Upload that bundle to the intended Play Console track. Use the existing signing setup when updating a published app. [Expo guide to Google Play submission](https://docs.expo.dev/submit/android/)

Before handing off a release, install it on a test device with disposable data. Enable airplane mode, cold-start it, create a product, confirm one Cash and one ATM sale, then close and reopen the app. Compare the catalog and Stats after restart. See [CHECKLIST.md](CHECKLIST.md) for the recorded emulator coverage and [PHASES.md](PHASES.md) for the implementation scope.
