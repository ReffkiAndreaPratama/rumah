# Rumah - Launcher Semua Tool

Satu halaman untuk membuka semua tool di jaringan rumah: stream deck, toolbox,
IOT hub, family board, photo backup, voice assistant, dan ROM launcher.

## Fitur

- Kartu per layanan dengan **status online/offline** (cek langsung ke API-nya)
- Alamat host bisa diganti (disimpan di perangkat) - berguna saat IP PC berubah
- Tampilan HP/TV, tanpa dependensi eksternal

## Menjalankan

Sajikan lewat server HTTP (butuh server untuk cek status lintas origin):

```powershell
D:\telegram-ai-bot\venv\Scripts\python.exe -m http.server 8093 --directory rumah
```

Atau pasang di STB bersama dashboard (lihat repo `stb-hinas`).

## Daftar layanan

Diatur di `app.js` (`SERVICES`): nama, port, dan path API untuk cek status.
Tambahkan layanan baru cukup dengan satu entri.

## Sudah diuji

Di browser: 7 kartu tampil, IOT Hub & PC Toolbox online (titik hijau), host
diganti lewat dialog dan tersimpan, tanpa error console (selain pesan CORS bawaan
browser saat service memang tidak berjalan).
