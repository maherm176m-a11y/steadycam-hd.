# SteadyCam HD Stabilizer — PWA untuk build dari HP

Project ini dibuat agar source bisa diedit dan di-host langsung dari HP Android. Tidak perlu Android Studio untuk menjalankan versi PWA.

## Fitur yang tersedia
- Kamera depan/belakang memakai browser `getUserMedia`
- Target 720p / 1080p dan 30 / 60 FPS
- Menampilkan resolusi dan frame rate aktual yang diberikan browser
- Rekam melalui MediaRecorder dan unduh file hasil
- Grid dan panduan horizon memakai sensor orientasi perangkat
- PWA manifest + service worker agar bisa dipasang ke layar utama

## Batasan stabilisasi (penting)
Versi web ini **belum melakukan koreksi guncangan video**. Indikator gyro hanya menunjukkan kemiringan HP. Browser Android tidak menyediakan kontrol EIS/OIS yang konsisten melalui API web standar. UI mencoba memeriksa apakah browser mengekspos capability terkait, tetapi hasilnya bukan bukti bahwa EIS sedang bekerja.

Jika target utama adalah video benar-benar stabil, diperlukan aplikasi native CameraX/Camera2 dengan dukungan EIS dari kamera/firmware atau pemrosesan video per-frame. Tidak ada cara HTML murni untuk menjamin fitur itu.

## Jalankan langsung dari HP untuk preview
1. Ekstrak ZIP di HP menggunakan pengelola file.
2. Untuk tes cepat, buka `index.html` lewat editor yang punya local preview. Akses kamera mungkin ditolak pada `file://`.
3. Agar kamera dan PWA berfungsi, host folder ini ke HTTPS (lihat langkah deploy).

## Deploy lewat GitHub Pages dari browser HP
1. Buat repository baru di GitHub melalui browser.
2. Upload isi folder project ini ke root repository (bukan folder ZIP-nya).
3. Di repository buka Settings → Pages.
4. Pada Build and deployment, pilih Deploy from a branch, branch `main`, folder `/root`, lalu Save.
5. Tunggu URL Pages tersedia. Buka URL HTTPS tersebut di Chrome Android.
6. Tekan Mulai Kamera dan izinkan Camera + Microphone.

Nama menu GitHub dapat berubah. Pastikan `index.html`, `manifest.webmanifest`, `sw.js`, `style.css`, `app.js`, dan folder `icons` berada di root yang sama.

## Pasang sebagai aplikasi PWA
Di Chrome Android, buka URL HTTPS → menu ⋮ → Install app atau Add to Home screen.

## Buat APK dari HP melalui PWABuilder
PWABuilder mendukung pembuatan paket Android dari PWA yang sudah online lewat HTTPS:
1. Buka https://www.pwabuilder.com/
2. Masukkan URL HTTPS SteadyCam yang sudah di-host.
3. Pilih Package for stores / Android.
4. Pilih opsi paket Android untuk pengujian, lalu Generate Package.
5. Unduh hasil ZIP dan cari APK di dalamnya.
6. Simpan file APK dan install di perangkat setelah Android mengizinkan instalasi dari sumber unduhan tersebut.

Dokumentasi: https://github.com/pwa-builder/PWABuilder/blob/main/docs/builder/other-android.md

## Format video
Browser memilih format MediaRecorder yang didukung (prioritas MP4 bila tersedia, lalu WebM). Tidak semua perangkat/browser menyediakan MP4. Hasil rekaman diunduh ke folder Download; penyimpanan langsung ke galeri belum dijamin.

## Catatan uji
- `getUserMedia` memerlukan secure context HTTPS (atau localhost).
- Target 1080p/60 FPS adalah permintaan ideal; periksa angka aktual di layar.
- Jika preview hitam, pastikan aplikasi lain tidak sedang memakai kamera, izinkan kamera/mikrofon, lalu refresh halaman.
