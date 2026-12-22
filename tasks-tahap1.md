# Tasks - Tahap 1: Kompres Foto Berkasin

## Setup & Configuration (Phase 1)

### TASK-1.1: Project Initialization
**Priority:** HIGH  
**Estimated Time:** 30 min  
**Dependencies:** None

**Description:**
Inisialisasi project Vite + Svelte + TypeScript + Tailwind CSS

**Acceptance Criteria:**
- [ ] Project dibuat dengan `npm create vite@latest` (template: svelte-ts)
- [ ] Tailwind CSS terinstall dan terkonfigurasi
- [ ] vite-plugin-pwa terinstall dan terkonfigurasi
- [ ] Vitest terinstall dan terkonfigurasi untuk unit testing
- [ ] File structure sesuai design document
- [ ] `npm run dev` berjalan tanpa error
- [ ] `npm run test` berjalan (meski belum ada test)
- [ ] Git repository initialized dengan .gitignore yang sesuai
- [ ] Node.js v22 digunakan (cek dengan `node --version`)

**Files to Create/Modify:**
- package.json
- vite.config.ts (dengan vite-plugin-pwa)
- tailwind.config.js
- tsconfig.json
- vitest.config.ts
- .gitignore

---

### TASK-1.2: PWA Configuration & Logo Creation
**Priority:** MEDIUM  
**Estimated Time:** 1 hour  
**Dependencies:** TASK-1.1

**Description:**
Setup PWA dengan vite-plugin-pwa dan buat logo sederhana untuk Berkasin

**Acceptance Criteria:**
- [ ] Logo SVG sederhana dibuat (tema: berkas/file/dokumen)
- [ ] Logo di-export ke icon-192.png dan icon-512.png
- [ ] vite-plugin-pwa sudah terkonfigurasi di vite.config.ts (dari TASK-1.1)
- [ ] PWA manifest otomatis ter-generate dengan nama "Berkasin"
- [ ] PWA bisa diinstall di mobile browser
- [ ] Aplikasi bisa berjalan offline setelah pertama kali dibuka
- [ ] Service worker otomatis ter-generate oleh plugin

**Files to Create/Modify:**
- public/logo.svg (logo utama)
- public/icon-192.png
- public/icon-512.png
- public/favicon.ico
- vite.config.ts (sudah ada dari TASK-1.1, tinggal verify manifest config)

**Notes:**
- TIDAK perlu buat manifest.json manual
- TIDAK perlu buat service-worker.ts manual
- Semua dihandle oleh vite-plugin-pwa

---

### TASK-1.3: TypeScript Types Definition
**Priority:** HIGH  
**Estimated Time:** 20 min  
**Dependencies:** TASK-1.1

**Description:**
Define semua TypeScript interfaces dan types yang dibutuhkan

**Acceptance Criteria:**
- [ ] CompressionOptions interface defined
- [ ] CompressionResult interface defined
- [ ] AppState interface defined
- [ ] Error types defined
- [ ] Worker message types defined
- [ ] Semua types exported dari src/lib/types/index.ts

**Files to Create:**
- src/lib/types/index.ts

---

## Core Logic (Phase 2)

### TASK-2.1: File Validator Utility
**Priority:** HIGH  
**Estimated Time:** 1 hour  
**Dependencies:** TASK-1.3

**Description:**
Implementasi validasi file format dan error handling

**Acceptance Criteria:**
- [ ] Function `isValidImageFormat()` cek MIME type (image/jpeg, image/png, image/webp)
- [ ] Function `validateImageFile()` coba load image untuk cek file rusak
- [ ] Function `getErrorMessage()` return pesan error bahasa Indonesia yang jelas
- [ ] Handle special case untuk HEIC (cek apakah browser support)
- [ ] Unit test untuk happy path dan error cases
- [ ] HEIC detection dan error message yang sesuai

**Files to Create:**
- src/lib/utils/fileValidator.ts

**Test Cases:**
- Valid JPG → return true
- Valid PNG → return true
- Valid WebP → return true
- Invalid format (GIF, BMP) → return false dengan message yang tepat
- Corrupted file → return false dengan message yang tepat
- HEIC di browser yang tidak support → return false dengan message

---

### TASK-2.2: LocalStorage Wrapper
**Priority:** LOW  
**Estimated Time:** 30 min  
**Dependencies:** TASK-1.3

**Description:**
Wrapper untuk simpan/load preferensi (target ukuran terakhir)

**Acceptance Criteria:**
- [ ] Function `saveLastTarget(size: number)` simpan ke localStorage
- [ ] Function `getLastTarget()` return number atau null
- [ ] Error handling jika localStorage tidak tersedia
- [ ] Ada comment jelas: JANGAN SIMPAN FILE DI SINI
- [ ] Try-catch untuk handle QuotaExceededError

**Files to Create:**
- src/lib/utils/storage.ts

---

### TASK-2.3: Image Compression Core Logic
**Priority:** HIGH  
**Estimated Time:** 4 hours  
**Dependencies:** TASK-2.1

**Description:**
Implementasi algoritma kompresi gambar dengan dimension reduction lalu binary search

**Acceptance Criteria:**
- [ ] Function `compressImage()` sesuai signature di design doc
- [ ] Gunakan `createImageBitmap` dengan `{imageOrientation: 'from-image'}`
- [ ] Return file asli jika sudah JPG dan < target (cek di awal)
- [ ] Handle PNG transparan dengan latar putih
- [ ] Encode dengan quality 0.5 terlebih dahulu
- [ ] Jika hasil > target, kecilkan dimensi 10% dan ulangi
- [ ] Batas pengecilan: sisi terpanjang minimal 600px
- [ ] Foto asli < 600px tidak diubah dimensinya
- [ ] Jika sudah hasil quality 0.5 < target, lakukan binary search (0.5 - 0.95) untuk kualitas optimal
- [ ] TIDAK pernah perbesar gambar
- [ ] Fungsi TIDAK PERNAH return null, selalu return CompressionResult
- [ ] Jika target terlalu kecil, return hasil terkecil + warning message
- [ ] Gunakan 1 KB = 1000 byte (bukan 1024)
- [ ] Fallback untuk browser tanpa OffscreenCanvas (gunakan Canvas biasa di main thread)
- [ ] Unit test dengan Vitest untuk berbagai skenario

**Files to Create:**
- src/lib/utils/imageCompressor.ts

**Algorithm Steps:**
1. Validate & read file
2. Check if already optimized (JPG < target) → return original
3. createImageBitmap dengan orientation correction
4. Check transparency → add white background if needed
5. Dimension reduction loop dengan encode quality 0.5:
   - Encode dengan quality 0.5
   - Jika > target dan sisi terpanjang > 600px → kecilkan 10%, ulangi
   - Jika > target dan sudah <= 600px → return hasil + warning
   - Jika <= target → lanjut ke binary search
6. Binary search loop untuk optimal quality (0.5 - 0.95)
7. Never upscale check
8. Return result (TIDAK PERNAH null)

**Edge Cases:**
- File 100 KB, target 200 KB, JPG → return original
- PNG transparant → putih background
- Target 10 KB untuk foto 5 MB → return minimum + warning
- Photo portrait dari HP → orientation correct
- Foto asli 400x300 (< 600px) target kecil → jangan resize, coba quality rendah dulu
- Browser tanpa OffscreenCanvas → fallback ke Canvas biasa

---

### TASK-2.4: Web Worker Implementation
**Priority:** HIGH  
**Estimated Time:** 2 hours  
**Dependencies:** TASK-2.3

**Description:**
Buat Web Worker untuk jalankan kompresi di background thread (hanya jika OffscreenCanvas didukung)

**Acceptance Criteria:**
- [ ] Worker terima message dengan file buffer dan options
- [ ] Worker panggil `compressImage()` function
- [ ] Worker kirim progress updates ke main thread
- [ ] Worker kirim result atau error ke main thread
- [ ] Worker handle multiple compression requests (queue jika perlu)
- [ ] Error di worker di-catch dan dikirim ke main thread
- [ ] TypeScript support untuk worker messages
- [ ] Jika OffscreenCanvas tidak tersedia, jangan gunakan worker (fallback ke main thread)

**Files to Create:**
- src/lib/workers/compressor.worker.ts

**Message Protocol:**
```typescript
// Main → Worker
{
  type: 'compress',
  fileBuffer: ArrayBuffer,
  fileName: string,
  targetSizeBytes: number
}

// Worker → Main (progress)
{
  type: 'progress',
  message: string,
  percentage?: number
}

// Worker → Main (success)
{
  type: 'success',
  result: CompressionResult
}

// Worker → Main (error)
{
  type: 'error',
  message: string
}
```

---

## UI Components (Phase 3)

### TASK-3.1: Footer Component
**Priority:** LOW  
**Estimated Time:** 15 min  
**Dependencies:** TASK-1.1

**Description:**
Component footer sederhana dengan credit text

**Acceptance Criteria:**
- [ ] Svelte component `Footer.svelte`
- [ ] Text: "Dibuat oleh Dimas Darma & Tirta Eka. Gratis, semoga bermanfaat."
- [ ] Styling dengan Tailwind (text-sm, text-gray-600, text-center)
- [ ] Fixed di bottom atau di akhir content
- [ ] Responsive untuk mobile 360px

**Files to Create:**
- src/lib/components/Footer.svelte

---

### TASK-3.2: FileInput Component
**Priority:** HIGH  
**Estimated Time:** 1 hour  
**Dependencies:** TASK-2.1

**Description:**
Component untuk input file dengan validasi

**Acceptance Criteria:**
- [ ] Input file dengan accept="image/jpeg,image/png,image/webp"
- [ ] Tampilkan nama file dan ukuran setelah dipilih
- [ ] Button "Pilih Foto" styled dengan Tailwind
- [ ] Validasi format menggunakan fileValidator
- [ ] Emit event ke parent dengan file yang valid
- [ ] Show error message jika format tidak valid
- [ ] Mobile-friendly (360px width)
- [ ] Visual feedback saat hover/focus

**Files to Create:**
- src/lib/components/FileInput.svelte

**Props:**
```typescript
// Output
export let onFileSelected: (file: File) => void;
export let onError: (message: string) => void;
```

---

### TASK-3.3: TargetSelector Component
**Priority:** MEDIUM  
**Estimated Time:** 1 hour  
**Dependencies:** TASK-2.2

**Description:**
Component untuk pilih target ukuran dengan quick buttons dan custom input

**Acceptance Criteria:**
- [ ] Quick buttons: 100 KB, 200 KB, 500 KB
- [ ] Custom input (number) dengan label "atau ... KB"
- [ ] Load target terakhir dari localStorage saat mount
- [ ] Simpan target ke localStorage saat berubah
- [ ] Emit event ke parent saat target berubah
- [ ] Validasi: target harus > 0
- [ ] Button active state untuk yang dipilih
- [ ] Mobile-friendly layout (360px width)
- [ ] Styling dengan Tailwind

**Files to Create:**
- src/lib/components/TargetSelector.svelte

**Props:**
```typescript
export let initialTarget: number = 200; // KB
export let onTargetChange: (targetKB: number) => void;
```

---

### TASK-3.4: PreviewResult Component
**Priority:** HIGH  
**Estimated Time:** 1.5 hours  
**Dependencies:** TASK-1.3

**Description:**
Component untuk tampilkan pratinjau hasil kompresi

**Acceptance Criteria:**
- [ ] Tampilkan gambar hasil kompresi (dari blob URL)
- [ ] Tampilkan ukuran "Sebelum" dan "Sesudah"
- [ ] Hitung dan tampilkan persentase penghematan
- [ ] Tombol "Unduh Hasil" untuk download blob
- [ ] Jika isOriginal=true, tampilkan badge "File asli sudah optimal"
- [ ] Jika target terlalu kecil, tampilkan warning message
- [ ] Handle loading state (skeleton atau spinner)
- [ ] Mobile-friendly (360px width)
- [ ] Image preview responsive (max-width: 100%)

**Files to Create:**
- src/lib/components/PreviewResult.svelte

**Props:**
```typescript
export let result: CompressionResult | null;
export let isLoading: boolean = false;
export let warningMessage: string | null = null;
```

**Features:**
- Download button create `<a>` dengan blob URL dan click programmatically
- Format ukuran file dengan fungsi helper (MB/KB)
- Preview image max height agar tidak terlalu panjang

---

### TASK-3.5: Main App Component
**Priority:** HIGH  
**Estimated Time:** 2 hours  
**Dependencies:** TASK-2.4, TASK-3.1, TASK-3.2, TASK-3.3, TASK-3.4

**Description:**
Main orchestrator yang menggabungkan semua komponen

**Acceptance Criteria:**
- [ ] State management untuk: selectedFile, targetSize, result, isCompressing, error
- [ ] Integration dengan Web Worker
- [ ] Flow: select file → select target → compress → show result
- [ ] Handle semua error states dan tampilkan ke user
- [ ] Loading indicator saat kompresi
- [ ] Tombol "Kompres Foto" disabled saat loading atau file belum dipilih
- [ ] Layout dengan header, main content, footer
- [ ] Mobile-first responsive (360px)
- [ ] Logo dan nama aplikasi "Berkasin" di header
- [ ] Deteksi OffscreenCanvas support, jika tidak ada gunakan fallback ke main thread

**Files to Create/Modify:**
- src/App.svelte
- src/app.css (global styles)

**State Flow:**
```
IDLE → FILE_SELECTED → TARGET_SELECTED → COMPRESSING → RESULT_READY
  ↓                                            ↓
ERROR ←──────────────────────────────────────┘
```

---

## Testing & Verification (Phase 4)

### TASK-4.1: Manual Testing - Desktop
**Priority:** HIGH  
**Estimated Time:** 1 hour  
**Dependencies:** TASK-3.5

**Description:**
Test semua flow di desktop browser (Chrome, Firefox, Safari)

**Acceptance Criteria:**
- [ ] TC-01: Kompresi standar (4 MB → 200 KB) ✓
- [ ] TC-02: Foto potret HP tidak berputar ✓
- [ ] TC-03: File asli sudah kecil (return original) ✓
- [ ] TC-04: PNG transparan (latar putih) ✓
- [ ] TC-05: Target terlalu kecil (show warning) ✓
- [ ] TC-06: Format tidak didukung (error message) ✓
- [ ] TC-08: Network tab tidak ada upload ✓
- [ ] Browser DevTools console tidak ada error
- [ ] Service worker registered successfully
- [ ] Test fallback tanpa OffscreenCanvas (simulate di Safari < 16.4 atau disable feature)

**Test Report:**
- Buat dokumen test-report-desktop.md dengan hasil testing
- Screenshot untuk setiap test case
- Catat performa (waktu kompresi)

---

### TASK-4.2: Manual Testing - Mobile
**Priority:** HIGH  
**Estimated Time:** 1.5 hours  
**Dependencies:** TASK-3.5

**Description:**
Test di mobile browser (Chrome Android, Safari iOS)

**Acceptance Criteria:**
- [ ] Semua TC dari TASK-4.1 juga di mobile ✓
- [ ] TC-07: Offline mode works ✓
- [ ] Upload foto dari galeri HP
- [ ] Upload foto langsung dari kamera
- [ ] UI tidak broken di 360px width
- [ ] Touch interactions smooth
- [ ] No horizontal scroll
- [ ] PWA installable
- [ ] PWA works offline setelah install
- [ ] Test fallback tanpa OffscreenCanvas di Safari < 16.4 jika memungkinkan

**Test Report:**
- Buat dokumen test-report-mobile.md
- Test di minimum 2 devices (Android + iOS)
- Screenshot hasil di mobile

---

### TASK-4.3: Performance Optimization
**Priority:** MEDIUM  
**Estimated Time:** 2 hours  
**Dependencies:** TASK-4.1, TASK-4.2

**Description:**
Optimasi performa berdasarkan hasil testing

**Acceptance Criteria:**
- [ ] Bundle size < 500 KB (gzipped)
- [ ] Initial load < 2 detik (3G throttling)
- [ ] Kompresi foto 4 MB < 5 detik
- [ ] Lighthouse PWA score > 90
- [ ] Lighthouse Performance score > 80
- [ ] Code splitting jika perlu (lazy load worker)
- [ ] Optimize images dan assets
- [ ] Minify production build

**Tools:**
- Chrome DevTools Lighthouse
- Network throttling (Slow 3G)
- Coverage tab untuk unused code

---

## Polish & Deployment (Phase 5)

### TASK-5.1: Branding & UI Polish
**Priority:** MEDIUM  
**Estimated Time:** 2 hours  
**Dependencies:** TASK-3.5

**Description:**
Buat nama, logo, dan polish UI/UX

**Acceptance Criteria:**
- [ ] Nama aplikasi: "Berkasin" (sudah fixed)
- [ ] Logo sudah dibuat di TASK-1.2
- [ ] Update manifest dengan nama dan icon final (sudah dari TASK-1.2)
- [ ] Polish button styles, colors, spacing
- [ ] Add smooth transitions (loading states, hover effects)
- [ ] Pastikan tidak mirip iLovePDF
- [ ] Footer dengan credit yang benar sudah ada dari TASK-3.1

**Deliverables:**
- Polished UI dengan branding konsisten
- Smooth transitions dan interactions

---

### TASK-5.2: Content & Copy Writing
**Priority:** LOW  
**Estimated Time:** 30 min  
**Dependencies:** TASK-5.1

**Description:**
Tulis copy yang jelas dan helpful

**Acceptance Criteria:**
- [ ] Header: Judul singkat yang jelas
- [ ] Subheading: Penjelasan singkat fitur
- [ ] Button labels jelas (Indonesia)
- [ ] Error messages helpful dan tidak teknis
- [ ] Success messages encouraging
- [ ] Tooltips jika perlu untuk guide user
- [ ] Instruksi singkat di halaman utama (optional)

**Tone:**
- Ramah, sederhana, helpful
- Bahasa Indonesia yang natural
- Tidak terlalu formal

---

### TASK-5.3: Cloudflare Pages Deployment
**Priority:** HIGH  
**Estimated Time:** 1 hour  
**Dependencies:** TASK-4.3

**Description:**
Deploy aplikasi ke Cloudflare Pages

**Acceptance Criteria:**
- [ ] Cloudflare Pages project dibuat
- [ ] Git repository connected
- [ ] Build settings dikonfigurasi (npm run build, dist/)
- [ ] Deploy berhasil dan aplikasi accessible
- [ ] Custom domain (optional) jika ada
- [ ] HTTPS enabled
- [ ] PWA berfungsi di production
- [ ] Service worker berfungsi di production
- [ ] Test offline mode di production URL

**Configuration:**
```
Build command: npm run build
Build output directory: dist
Node version: 22
```

---

### TASK-5.4: Documentation & README
**Priority:** MEDIUM  
**Estimated Time:** 45 min  
**Dependencies:** TASK-5.3

**Description:**
Tulis README.md untuk dokumentasi project

**Acceptance Criteria:**
- [ ] Deskripsi project
- [ ] Link ke aplikasi (production URL)
- [ ] Fitur yang ada (Tahap 1)
- [ ] Tech stack
- [ ] How to run locally (dengan Node.js v22)
- [ ] How to build
- [ ] How to test
- [ ] Browser compatibility
- [ ] Privacy policy (singkat): "Semua file diproses di perangkat Anda, tidak pernah dikirim ke server"
- [ ] Credits: "Dibuat oleh Dimas Darma & Tirta Eka"
- [ ] License (MIT recommended)

**Files to Create:**
- README.md

---

## Task Summary

### Phase 1: Setup & Configuration (3 tasks, ~2 hours)
- TASK-1.1: Project Initialization
- TASK-1.2: PWA Configuration
- TASK-1.3: TypeScript Types Definition

### Phase 2: Core Logic (4 tasks, ~8 hours)
- TASK-2.1: File Validator Utility
- TASK-2.2: LocalStorage Wrapper
- TASK-2.3: Image Compression Core Logic
- TASK-2.4: Web Worker Implementation

### Phase 3: UI Components (5 tasks, ~6 hours)
- TASK-3.1: Footer Component
- TASK-3.2: FileInput Component
- TASK-3.3: TargetSelector Component
- TASK-3.4: PreviewResult Component
- TASK-3.5: Main App Component

### Phase 4: Testing & Verification (3 tasks, ~5 hours)
- TASK-4.1: Manual Testing - Desktop
- TASK-4.2: Manual Testing - Mobile
- TASK-4.3: Performance Optimization

### Phase 5: Polish & Deployment (4 tasks, ~5 hours)
- TASK-5.1: Branding & UI Polish
- TASK-5.2: Content & Copy Writing
- TASK-5.3: Cloudflare Pages Deployment
- TASK-5.4: Documentation & README

**Total Estimated Time:** ~26 hours

---

## Priority Matrix

### Must Have (Critical Path)
1. TASK-1.1 (Project Init)
2. TASK-1.3 (Types)
3. TASK-2.1 (Validator)
4. TASK-2.3 (Core Compression)
5. TASK-2.4 (Web Worker)
6. TASK-3.2 (FileInput)
7. TASK-3.4 (PreviewResult)
8. TASK-3.5 (Main App)
9. TASK-4.1 (Desktop Testing)
10. TASK-4.2 (Mobile Testing)
11. TASK-5.3 (Deployment)

### Should Have
- TASK-1.2 (PWA)
- TASK-3.3 (TargetSelector)
- TASK-4.3 (Performance)
- TASK-5.1 (Branding)
- TASK-5.4 (README)

### Could Have
- TASK-2.2 (LocalStorage)
- TASK-3.1 (Footer)
- TASK-5.2 (Copywriting)

---

## Development Order Recommendation

**Week 1 (Days 1-3): Foundation**
- Day 1: TASK-1.1, TASK-1.3, TASK-2.1
- Day 2: TASK-2.3 (most complex, focus here)
- Day 3: TASK-2.4, TASK-2.2

**Week 1 (Days 4-5): UI**
- Day 4: TASK-3.1, TASK-3.2, TASK-3.3
- Day 5: TASK-3.4, TASK-3.5

**Week 2 (Days 6-7): Testing & Polish**
- Day 6: TASK-1.2, TASK-4.1, TASK-4.2
- Day 7: TASK-4.3, TASK-5.1, TASK-5.2

**Week 2 (Day 8): Deploy**
- Day 8: TASK-5.3, TASK-5.4

---

## Notes

- **NO SCOPE CREEP**: Jangan tambah fitur di luar Tahap 1
- **Privacy First**: Pastikan tidak ada file yang terkirim ke server (cek Network tab)
- **Mobile Priority**: Selalu test di 360px width
- **Indonesian**: Semua UI text dalam Bahasa Indonesia
- **Ask First**: Jika ada yang tidak jelas di dokumen, TANYA sebelum koding

## Questions to Clarify Before Starting

~~1. **Nama aplikasi**: Sudah ada ide nama atau buat sendiri? (untuk branding & footer)~~ ✅ **ANSWERED: Berkasin**
~~2. **Logo**: Butuh help untuk design logo atau akan dibuat sendiri?~~ ✅ **ANSWERED: Buat SVG sederhana**
~~3. **Footer credit**: "Dibuat oleh [NAMA KAMU]" - nama apa yang mau dipakai?~~ ✅ **ANSWERED: Dimas Darma & Tirta Eka**
4. **Target deployment timeline**: Ada deadline tertentu?
5. **Testing devices**: Ada akses ke Android dan iOS device untuk testing?
6. **Domain**: Akan pakai custom domain atau cukup *.pages.dev?

## Revisions Applied

✅ **Binary search algorithm**: Encode quality 0.5 dulu, jika > target kecilkan dimensi 10%, fungsi tidak return null
✅ **Batas pengecilan**: Sisi terpanjang minimal 600px, foto < 600px tidak diubah dimensinya
✅ **Compression flow**: Langkah 7 yang tidak berguna dihapus
✅ **PWA**: Pakai vite-plugin-pwa untuk manifest dan service worker otomatis
✅ **Fallback OffscreenCanvas**: Harus jalan di main thread dan dites (Safari < 16.4)
✅ **Node version**: Ganti ke Node 22
✅ **Testing**: Tambah Vitest untuk unit test
