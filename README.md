# Hello Res website

[Website](https://hello-res-music.vercel.app/) · [App source](https://github.com/SC136/hello-res) · [Android releases](https://github.com/SC136/hello-res/releases)

Hello Res is an offline music player for Android 7.0 and newer. This repository contains the download website and its interactive player preview. The [app repository](https://github.com/SC136/hello-res) hosts the Android and Windows source code and signed Android releases.

## Install

Download the signed APK from [the latest release](https://github.com/SC136/hello-res/releases/latest). On Android, open the downloaded file and follow the installation prompts. The application ID is `dev.swar.hellores`.

The public release signing certificate has this SHA-256 fingerprint.

```
57e3c86541674296c2d06514993799499ba8507326a38475977ee744215c004f
```

Each release includes a separate SHA-256 checksum for the APK itself.

## Develop the site

Serve the static files locally with a server that supports HTTP byte ranges so the audio player can seek.

```sh
npx --yes serve@14.2.5 public
```

Open the printed local address. No build step, account, or API key is required. Vercel publishes only `public/`.

The preview uses the three bundled instrumentals, Dusk, Slow Tide, and Orbit. Playback starts only after user interaction. Preview likes and playback settings reset on reload.

## Update the download

1. Verify the APK signature, application ID, minimum Android version and package checksum.
2. Upload the signed APK to a [release in the app repository](https://github.com/SC136/hello-res/releases). Keep signing material outside both repositories.
3. Update the links, version, size and checksum in `public/index.html`. Regenerate `public/media/download.png` with the same direct asset URL.
4. Test the QR code, playback, seeking and the downloaded file in a signed-out browser.

## License

The website code is available under the [MIT License](LICENSE). The fonts are distributed under their respective [SIL Open Font Licenses](public/fonts/). The Hello Res name and branding, artwork, audio and Android binaries are excluded from the website code license.
