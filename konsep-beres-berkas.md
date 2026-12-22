Konsep: Beres Berkas
Tujuan

Web gratis tanpa iklan untuk mengurus berkas (lamaran, kuliah, CPNS). Semua file diproses di perangkat pengguna.

Aturan wajib
File pengguna TIDAK PERNAH dikirim ke server mana pun.
Tanpa login, tanpa backend, tanpa database, tanpa iklan.
localStorage hanya untuk pengaturan (misalnya target ukuran terakhir), bukan file.
Bahasa Indonesia, utamakan tampilan HP (lebar 360px).
Nama, logo, dan tampilan dibuat sendiri, tidak meniru iLovePDF.
Footer: "Dibuat oleh [NAMA KAMU]. Gratis, semoga bermanfaat."
Stack
Vite, Svelte, TypeScript, Tailwind CSS
Web Worker untuk proses berat
@cantoo/pdf-lib (baru dipakai di tahap 2)
PWA (bisa offline)
Hosting: Cloudflare Pages
Tahap 1: Kompres foto (kerjakan ini saja dulu)
Alur
Pilih foto (JPG, PNG, WebP).
Pilih target: 100, 200, 500 KB, atau isi sendiri.
Tekan Kompres, lihat pratinjau dan ukuran sebelum/sesudah, lalu Unduh.
Cara kerja
Baca gambar dengan createImageBitmap (imageOrientation: "from-image") agar foto tidak miring.
Encode JPEG di OffscreenCanvas. Cari kualitas tertinggi yang masih di bawah target dengan binary search (0.5 sampai 0.95).
Kalau pada kualitas 0.5 masih kebesaran, kecilkan dimensi 10% lalu ulangi.
1 KB = 1000 byte, supaya aman untuk batas portal.
Jangan pernah memperbesar gambar.
Kalau file asli sudah JPG dan di bawah target, kembalikan file aslinya.
PNG transparan diberi latar putih.
Sediakan cadangan kalau OffscreenCanvas tidak didukung.
Pesan kesalahan
Format tidak didukung (termasuk HEIC kalau browser tidak bisa membacanya).
File rusak.
Target terlalu kecil: tampilkan hasil terkecil yang masih layak dan jelaskan.
Selesai kalau
Foto 4 MB dengan target 200 KB menghasilkan file maksimal 200.000 byte.
Foto potret dari HP tidak berputar.
Tab Network tidak menunjukkan file diunggah.
Jalan di Chrome Android dan Safari iPhone.
Tetap bisa dipakai saat offline setelah pertama dibuka.
Tahap 2 (nanti)

Gabung PDF dan gambar ke PDF, urutan bisa diatur.

Tahap 3 (nanti)

Pas foto 2x3, 3x4, 4x6 dan ganti latar.