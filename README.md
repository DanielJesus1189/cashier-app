# caixa-instituna

A caixa-instituna permite calcular pedidos e registar as vendas do dia sem ligação à Internet, num telemóvel ou tablet Android. Os preços são em euros e os pagamentos em numerário ou por Multibanco são recebidos à parte. O catálogo e as vendas confirmadas ficam guardados no dispositivo.

## Instalar e utilizar no Android

A aplicação requer o Android 7.0 (API 24) ou posterior. O APK assinado é compatível com dispositivos ARM64, ARM de 32 bits e x86_64.

1. Peça o APK assinado da caixa-instituna à pessoa responsável pela instalação.
2. Abra o APK no dispositivo Android e toque em **Instalar**. Se o Android pedir autorização, permita a instalação a partir do navegador ou gestor de ficheiros que abriu o APK. Pode desativar essa permissão depois de instalar. [Instruções do Android](https://support.google.com/pixelphone/answer/7391672?hl=pt-PT)
3. Abra a **caixa-instituna**. Na primeira utilização, abra o **Catálogo**, adicione uma categoria e depois um produto. Pode introduzir preços como `2,50` ou `2.50`.
4. Toque uma vez num produto para adicionar uma unidade. Toque duas vezes para indicar a quantidade. Num telemóvel, toque em **Abrir pedido** para rever o pedido. Num ecrã largo, o pedido aparece ao lado do menu.
5. Depois de receber o pagamento, selecione **Numerário** ou **Multibanco**, verifique o valor e toque em **Confirmar**. A secção **Vendas** apresenta as vendas do dia por método de pagamento e por produto, de acordo com a data local do dispositivo.

Instale as atualizações sobre a aplicação existente, com o mesmo identificador e uma chave de assinatura compatível, para manter o catálogo e as vendas. Desinstalar a aplicação ou limpar o armazenamento apaga os dados locais. Os pedidos por concluir desaparecem quando a aplicação é fechada por completo.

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
