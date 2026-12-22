# Requirements - Tahap 1: Kompres Foto Berkasin

## Fungsional

### Input
- FR-1.1: Pengguna dapat memilih 1 file foto dengan format JPG, PNG, atau WebP
- FR-1.2: Pengguna dapat memilih target ukuran dari opsi: 100 KB, 200 KB, 500 KB
- FR-1.3: Pengguna dapat memasukkan target ukuran kustom dalam KB

### Proses
- FR-2.1: Sistem membaca gambar dengan `createImageBitmap` dengan opsi `imageOrientation: "from-image"` agar foto tidak miring
- FR-2.2: Sistem menggunakan OffscreenCanvas untuk encode JPEG (dengan fallback ke Canvas biasa di main thread untuk browser yang tidak mendukung)
- FR-2.3: Jika file asli sudah JPG dan ukurannya sudah di bawah target, sistem mengembalikan file asli
- FR-2.4: Sistem encode dengan kualitas 0.5 terlebih dahulu
- FR-2.5: Jika hasil masih di atas target, sistem mengecilkan dimensi 10% dan mengulangi proses
- FR-2.6: Batas pengecilan: sisi terpanjang minimal 600px (foto yang aslinya lebih kecil dari 600px tidak diubah dimensinya)
- FR-2.7: Jika hasil pada kualitas 0.5 sudah di bawah target, sistem mencari kualitas tertinggi (0.5 - 0.95) yang masih di bawah target menggunakan binary search
- FR-2.8: Sistem menggunakan konversi 1 KB = 1000 byte (bukan 1024)
- FR-2.9: Sistem TIDAK PERNAH memperbesar gambar
- FR-2.10: Fungsi kompresi TIDAK PERNAH mengembalikan null, selalu mengembalikan hasil terbaik yang bisa dicapai
- FR-2.11: Untuk PNG transparan, sistem menambahkan latar belakang putih

### Output
- FR-3.1: Sistem menampilkan pratinjau gambar hasil kompresi
- FR-3.2: Sistem menampilkan ukuran file sebelum kompresi
- FR-3.3: Sistem menampilkan ukuran file sesudah kompresi
- FR-3.4: Pengguna dapat mengunduh hasil kompresi

### Error Handling
- FR-4.1: Sistem menampilkan pesan kesalahan untuk format tidak didukung (termasuk HEIC jika browser tidak mendukung)
- FR-4.2: Sistem menampilkan pesan kesalahan untuk file rusak
- FR-4.3: Jika target terlalu kecil, sistem menampilkan hasil terkecil yang masih layak beserta penjelasan

## Non-Fungsional

### Keamanan & Privasi
- NFR-1.1: File pengguna TIDAK PERNAH dikirim ke server mana pun
- NFR-1.2: Semua proses kompresi dilakukan di perangkat pengguna (client-side)
- NFR-1.3: Tidak ada login, backend, atau database
- NFR-1.4: localStorage HANYA digunakan untuk pengaturan (misalnya target ukuran terakhir), BUKAN untuk menyimpan file

### Performa
- NFR-2.1: Proses berat dijalankan di Web Worker agar UI tetap responsif
- NFR-2.2: Aplikasi harus berfungsi dengan cepat untuk foto berukuran hingga 4 MB

### Kompatibilitas
- NFR-3.1: Aplikasi harus berfungsi di Chrome Android
- NFR-3.2: Aplikasi harus berfungsi di Safari iPhone
- NFR-3.3: Menyediakan fallback ke Canvas biasa di main thread untuk browser tanpa OffscreenCanvas (Safari < 16.4)
- NFR-3.4: Fallback harus ditest dan berfungsi dengan baik

### Offline & PWA
- NFR-4.1: Aplikasi dikonfigurasi sebagai PWA (Progressive Web App)
- NFR-4.2: Aplikasi tetap bisa dipakai saat offline setelah pertama kali dibuka

### UI/UX
- NFR-5.1: Tampilan utama untuk HP (optimasi untuk lebar 360px)
- NFR-5.2: Bahasa Indonesia di seluruh interface
- NFR-5.3: Tanpa iklan
- NFR-5.4: Nama, logo, dan tampilan dibuat sendiri (tidak meniru iLovePDF)
- NFR-5.5: Footer harus berisi: "Dibuat oleh Dimas Darma & Tirta Eka. Gratis, semoga bermanfaat."

### Teknologi
- NFR-6.1: Menggunakan Vite sebagai build tool
- NFR-6.2: Menggunakan Svelte sebagai framework
- NFR-6.3: Menggunakan TypeScript
- NFR-6.4: Menggunakan Tailwind CSS untuk styling
- NFR-6.5: Menggunakan Web Worker untuk proses kompresi
- NFR-6.6: Hosting di Cloudflare Pages
- NFR-6.7: Menggunakan vite-plugin-pwa untuk PWA setup (manifest dan service worker otomatis)
- NFR-6.8: Menggunakan Vitest untuk unit testing
- NFR-6.9: Node.js versi 22

## Kriteria Selesai (Definition of Done)

- DOD-1: Foto berukuran 4 MB dengan target 200 KB menghasilkan file maksimal 200.000 byte
- DOD-2: Foto potret dari HP tidak berputar/miring setelah dikompresi
- DOD-3: Tab Network di browser DevTools tidak menunjukkan file diunggah ke server
- DOD-4: Aplikasi berjalan di Chrome Android
- DOD-5: Aplikasi berjalan di Safari iPhone
- DOD-6: Aplikasi tetap bisa dipakai saat offline setelah pertama kali dibuka

## Out of Scope (Tahap 1)

- Gabung PDF dan gambar ke PDF (Tahap 2)
- Pas foto dan ganti latar (Tahap 3)
- Batch processing (kompresi banyak file sekaligus)
- Fitur crop, rotate, atau edit gambar
