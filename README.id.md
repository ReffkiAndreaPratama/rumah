# Rumah - Launcher Semua Tool

[![Platform: Web](https://img.shields.io/badge/platform-web-8df3ff)](https://developer.mozilla.org/id/docs/Web/HTML)
[![PWA](https://img.shields.io/badge/PWA-installable-c9f45f)](manifest.webmanifest)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9f45f)](LICENSE)

Satu halaman untuk membuka semua tool di jaringan rumah: stream deck, toolbox,
IOT hub, family board, photo backup, voice assistant, dan ROM launcher.

![Screenshot](docs/screenshot.png)

*English version: [README.md](README.md)*

## Fitur

- Kartu per layanan dengan **status online/offline** (cek langsung ke API-nya)
- Alamat host bisa diganti (disimpan di perangkat) - berguna saat IP PC berubah
- Tampilan HP/TV, tanpa dependensi eksternal
- Bisa dipasang sebagai PWA ([`manifest.webmanifest`](manifest.webmanifest))

## Kebutuhan

- Browser modern (HP, TV, atau PC).
- Server HTTP lokal - halaman mengecek layanan lain, jadi `file://` tidak cukup.

## Menjalankan

Sajikan lewat server HTTP:

```powershell
python -m http.server 8093 --directory rumah
```

Lalu buka `http://localhost:8093/`. Atau pasang di STB bersama dashboard
(lihat repo [stb-hinas](https://github.com/ReffkiAndreaPratama/stb-hinas)).

## Daftar layanan

Diatur di `app.js` (`SERVICES`): nama, port, dan path API untuk cek status.
Tambahkan layanan baru cukup dengan satu entri.

## Data & privasi

Setelan host tersimpan di localStorage browser pada perangkat. Cek status berjalan
langsung dari browser ke layanan milikmu di jaringan lokal - tidak ada permintaan
eksternal atau analytics.

## Sudah diuji

Di browser: 7 kartu tampil, IOT Hub & PC Toolbox online (titik hijau), host
diganti lewat dialog dan tersimpan, tanpa error console (selain pesan CORS bawaan
browser saat service memang tidak berjalan).

## Lisensi

MIT - lihat [LICENSE](LICENSE).
