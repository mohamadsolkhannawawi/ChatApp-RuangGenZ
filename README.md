# ChatApp Ruang GenZ

## Deskripsi Proyek

ChatApp Ruang GenZ adalah aplikasi obrolan seluler yang dibangun menggunakan React Native. Proyek ini bertujuan untuk menyediakan platform komunikasi real-time yang memungkinkan pengguna untuk mengirim dan menerima pesan secara instan. Aplikasi ini dirancang dengan arsitektur yang modern dan skalabel, menggunakan TypeScript untuk keamanan tipe dan React Navigation untuk navigasi antar layar.

## Struktur Proyek

Berikut adalah gambaran umum tentang struktur direktori dan file dalam proyek ini, dengan fokus pada direktori `src` yang berisi kode sumber utama aplikasi.

```
ChatApp-RuangGenZ/
├── android/              # Kode spesifik platform Android
├── ios/                  # Kode spesifik platform iOS
├── src/                  # Direktori utama kode sumber aplikasi
│   ├── assets/           # Aset statis seperti gambar dan logo
│   ├── components/       # Komponen UI yang dapat digunakan kembali (Avatar, Button, Input, etc.)
│   ├── constants/        # Nilai konstan seperti warna, tema, dll.
│   ├── context/          # Konteks React untuk manajemen state global (e.g., AuthContext)
│   ├── hooks/            # Custom hooks React
│   ├── navigation/       # Konfigurasi navigasi aplikasi (AuthNavigator, MainNavigator)
│   ├── screens/          # Komponen layar utama aplikasi (Login, Register, Chat, Profile)
│   ├── services/         # Layanan untuk berinteraksi dengan API atau penyimpanan lokal (MMKVStorage)
│   └── types/            # Definisi tipe TypeScript global
├── .eslintrc.js          # Konfigurasi ESLint untuk kualitas kode
├── package.json          # Daftar dependensi dan skrip proyek
└── tsconfig.json         # Konfigurasi TypeScript
```

## Cara Menjalankan Proyek

### Prasyarat

Pastikan lingkungan pengembangan Anda sudah terpasang perangkat lunak berikut:
- [Node.js](https://nodejs.org/) (versi LTS direkomendasikan)
- [Yarn](https://yarnpkg.com/) atau [NPM](https://www.npmjs.com/) (termasuk dengan Node.js)
- [Lingkungan React Native CLI](https://reactnative.dev/docs/environment-setup) (pilih "React Native CLI Quickstart")
  -   Android Studio untuk menjalankan di Android
  -   Xcode untuk menjalankan di iOS (hanya di macOS)
- Editor kode seperti [Visual Studio Code](https://code.visualstudio.com/)

### Instalasi

1.  **Clone repositori ini:**
    ```bash
    git clone https://github.com/mohamadsolkhannawawi/ChatApp-RuangGenZ.git
    ```
2.  **Masuk ke direktori proyek:**
    ```bash
    cd ChatApp-RuangGenZ
    ```
3.  **Instal dependensi proyek:**
    Gunakan `npm` (karena ada `package-lock.json`):
    ```bash
    npm install
    ```
    Atau jika Anda lebih suka `yarn`:
    ```bash
    yarn install
    ```

### Menjalankan Aplikasi

1.  **Jalankan Metro Bundler:**
    Buka terminal baru di direktori proyek dan jalankan:
    ```bash
    npx react-native start
    ```
2.  **Jalankan di Android:**
    Pastikan emulator Android berjalan atau perangkat fisik terhubung, lalu jalankan:
    ```bash
    npx react-native run-android
    ```
3.  **Jalankan di iOS (hanya untuk macOS):**
    Pastikan simulator iOS berjalan atau perangkat fisik terhubung, lalu jalankan:
    ```bash
    npx react-native run-ios
    ```

## Dokumentasi Resmi

Untuk informasi lebih lanjut tentang teknologi yang digunakan dalam proyek ini, silakan merujuk ke dokumentasi resmi:

-   [React Native](https://reactnative.dev/docs/getting-started)
-   [React Navigation](https://reactnavigation.org/docs/getting-started/)
-   [TypeScript](https://www.typescriptlang.org/docs/)

## Penyelesaian Masalah (Troubleshooting)

Berikut adalah beberapa masalah umum yang mungkin Anda temui dan cara mengatasinya:

-   **Gagal build di Android karena masalah Gradle:**
    Coba bersihkan cache Gradle. Masuk ke direktori `android` dan jalankan:
    ```bash
    ./gradlew clean
    ```
    Lalu coba jalankan `npx react-native run-android` lagi.

-   **Aplikasi crash saat dibuka (masalah cache):**
    Terkadang Metro Bundler menyimpan cache yang bermasalah. Coba jalankan server dengan opsi untuk mereset cache:
    ```bash
    npx react-native start --reset-cache
    ```

-   **Gagal menginstal Pods di iOS:**
    Jika Anda mengalami masalah dengan dependensi iOS (CocoaPods), coba perbarui dan instal ulang pod:
    ```bash
    cd ios && pod install --repo-update
    ```
