# Rumah - All-in-one Launcher

[![Platform: Web](https://img.shields.io/badge/platform-web-8df3ff)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![PWA](https://img.shields.io/badge/PWA-installable-c9f45f)](manifest.webmanifest)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9f45f)](LICENSE)

One page to open every tool on the home network: stream deck, toolbox,
IOT hub, family board, photo backup, voice assistant, and ROM launcher.

![Screenshot](docs/screenshot.png)

*Versi Bahasa Indonesia: [README.id.md](README.id.md)*

## Features

- One card per service with **online/offline status** (checked directly against its API)
- Host address can be changed (saved on the device) - useful when the PC IP changes
- Phone/TV layout, no external dependencies
- Installable as a PWA ([`manifest.webmanifest`](manifest.webmanifest))

## Requirements

- A modern browser (phone, TV, or PC).
- A local HTTP server - the page checks other services, so `file://` is not enough.

## Run

Serve the folder over HTTP:

```powershell
python -m http.server 8093 --directory rumah
```

Then open `http://localhost:8093/`. Or install it on the STB together with the
dashboard (see the [stb-hinas](https://github.com/ReffkiAndreaPratama/stb-hinas) repo).

## Service list

Configured in `app.js` (`SERVICES`): name, port, and API path used for the status
check. Adding a new service is just one entry.

## Data & privacy

The host setting is stored in the browser's localStorage on the device. Status
checks go straight from your browser to your own services on the local network -
there are no external requests or analytics.

## Tested

In a browser: 7 cards shown, IOT Hub & PC Toolbox online (green dots), host changed
through the dialog and persisted, no console errors (apart from the browser's own
CORS message when a service is not running).

## License

MIT - see [LICENSE](LICENSE).

## Kontrol suite & notifikasi (v2)

- Panel **Kontrol Suite** menampilkan status tiap layanan dari Rumah Suite API
  (port 8096) dengan tombol **Nyalakan semua / Matikan semua**.
- **Notifikasi PC → HP**: halaman memantau notifikasi dari PC Toolbox dan
  menampilkannya sebagai toast; tombol **Notifikasi** meminta izin notifikasi browser.
- Port suite dan toolbox bisa diubah di dialog **Host**.
