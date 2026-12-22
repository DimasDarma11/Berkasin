# Design Document - Tahap 1: Kompres Foto Berkasin

## Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (Client)                      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                     Main Thread                         │ │
│  │  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐  │ │
│  │  │  UI (Svelte) │  │ localStorage│  │ File Reader  │  │ │
│  │  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘  │ │
│  │         │                 │                │           │ │
│  │         └─────────────────┴────────────────┘           │ │
│  │                          │                              │ │
│  └──────────────────────────┼──────────────────────────────┘ │
│                             │                                │
│                      postMessage()                           │
│                             │                                │
│  ┌──────────────────────────┼──────────────────────────────┐ │
│  │                     Web Worker                          │ │
│  │  ┌───────────────────────▼─────────────────────────┐   │ │
│  │  │  Image Compression Engine                       │   │ │
│  │  │  - createImageBitmap                            │   │ │
│  │  │  - OffscreenCanvas                              │   │ │
│  │  │  - Binary Search Algorithm                      │   │ │
│  │  │  - Dimension Reduction                          │   │ │
│  │  └─────────────────────────────────────────────────┘   │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  TIDAK ADA KOMUNIKASI KE SERVER                              │
└───────────────────────────────────────────────────────────────┘
```

## Struktur Folder

```
Berkasin/
├── public/
│   ├── favicon.ico
│   └── manifest.json              # PWA manifest
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── FileInput.svelte   # Komponen input file
│   │   │   ├── TargetSelector.svelte  # Pilih target ukuran
│   │   │   ├── PreviewResult.svelte   # Pratinjau hasil
│   │   │   └── Footer.svelte      # Footer dengan credit
│   │   ├── workers/
│   │   │   └── compressor.worker.ts   # Web Worker untuk kompresi
│   │   ├── utils/
│   │   │   ├── imageCompressor.ts     # Logic kompresi
│   │   │   ├── fileValidator.ts       # Validasi file
│   │   │   └── storage.ts             # localStorage wrapper
│   │   └── types/
│   │       └── index.ts               # TypeScript types
│   ├── App.svelte                     # Main app component
│   ├── main.ts                        # Entry point
│   ├── app.css                        # Global styles
│   └── service-worker.ts              # Service worker untuk PWA
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## Alur Data & Proses

### 1. User Flow

```
[Pilih File] → [Pilih Target] → [Tekan Kompres] → [Lihat Pratinjau] → [Unduh]
```

### 2. Compression Flow (di Web Worker)

```
Input: File gambar, target ukuran (dalam byte)

1. Validasi format & baca file
   ↓
2. Cek: Apakah sudah JPG dan < target?
   ├─ YA → Return file asli
   └─ TIDAK → Lanjut ke step 3
   ↓
3. createImageBitmap dengan {imageOrientation: "from-image"}
   ↓
4. Cek transparansi (untuk PNG)
   ├─ Transparan → Tambahkan latar putih
   └─ Tidak → Lanjut
   ↓
5. Encode dengan kualitas 0.5
   ↓
6. Ukuran hasil > target?
   ├─ YA → Kecilkan dimensi 10% (cek batas min 600px), ulangi dari step 5
   └─ TIDAK → Lanjut ke step 7
   ↓
7. Binary Search untuk kualitas optimal (0.5 - 0.95)
   Loop:
     - Encode dengan kualitas tengah
     - Cek ukuran hasil
     - Adjust range berdasarkan hasil
   ↓
8. Return hasil kompresi (TIDAK PERNAH null)

Output: Blob JPEG, ukuran sebelum, ukuran sesudah, metadata

Catatan:
- Sisi terpanjang minimal 600px (jangan kecilkan foto yang aslinya < 600px)
- Jika sudah mencapai batas minimum dan masih > target, return hasil terkecil + flag warning
- Fungsi SELALU return hasil, tidak pernah null atau throw untuk target terlalu kecil
```

### 3. Binary Search Algorithm

```typescript
// Pseudocode - dijalankan SETELAH hasil quality 0.5 sudah < target
function findOptimalQuality(canvas, targetSize) {
  let minQuality = 0.5;
  let maxQuality = 0.95;
  let bestBlob = null;
  let iterations = 0;
  const maxIterations = 10; // Batasi iterasi
  
  while (iterations < maxIterations && (maxQuality - minQuality) > 0.01) {
    const midQuality = (minQuality + maxQuality) / 2;
    const blob = await canvas.convertToBlob({
      type: 'image/jpeg',
      quality: midQuality
    });
    
    if (blob.size <= targetSize) {
      bestBlob = blob;
      minQuality = midQuality; // Coba kualitas lebih tinggi
    } else {
      maxQuality = midQuality; // Turunkan kualitas
    }
    
    iterations++;
  }
  
  return bestBlob;
}

// Dimension reduction dilakukan SEBELUM binary search
function reduceUntilFits(imageBitmap, targetSize) {
  let width = imageBitmap.width;
  let height = imageBitmap.height;
  const minDimension = 600;
  
  while (true) {
    // Encode quality 0.5
    const result = await encodeWithQuality(width, height, 0.5);
    
    if (result.size <= targetSize) {
      // Sudah pas, lakukan binary search untuk kualitas lebih tinggi
      return findOptimalQuality(width, height, targetSize);
    }
    
    // Cek apakah masih bisa dikecilkan
    const longestSide = Math.max(width, height);
    if (longestSide <= minDimension) {
      // Sudah minimal, return hasil terkecil
      return { blob: result, warning: true };
    }
    
    // Kecilkan 10%
    width = Math.floor(width * 0.9);
    height = Math.floor(height * 0.9);
  }
}
```

## Komponen & Tanggung Jawab

### 1. App.svelte (Main Orchestrator)
- Koordinasi antara komponen
- State management (file, target, result, loading, error)
- Komunikasi dengan Web Worker

### 2. FileInput.svelte
- Input file dengan accept="image/jpeg,image/png,image/webp"
- Tampilkan nama file dan ukuran
- Validasi format

### 3. TargetSelector.svelte
- Quick buttons: 100, 200, 500 KB
- Input kustom untuk target ukuran
- Simpan/load target terakhir dari localStorage

### 4. PreviewResult.svelte
- Tampilkan gambar hasil
- Info ukuran before/after
- Tombol unduh
- Persentase pengurangan ukuran

### 5. Footer.svelte
- Credit text: "Dibuat oleh Dimas Darma & Tirta Eka. Gratis, semoga bermanfaat."

### 6. compressor.worker.ts (Web Worker)
- Terima message dari main thread
- Proses kompresi
- Kirim progress updates
- Return hasil atau error

### 7. imageCompressor.ts (Core Logic)
```typescript
interface CompressionOptions {
  targetSizeBytes: number;
  imageOrientation: 'from-image';
}

interface CompressionResult {
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  quality: number;
  isOriginal: boolean; // true jika return file asli
  warning?: string; // jika target terlalu kecil
}

// TIDAK PERNAH return null, selalu return CompressionResult
async function compressImage(
  file: File, 
  options: CompressionOptions
): Promise<CompressionResult>
```

### 8. fileValidator.ts
```typescript
// Validasi format yang didukung
function isValidImageFormat(file: File): boolean

// Cek apakah file bisa dibaca
async function validateImageFile(file: File): Promise<boolean>

// Generate error message yang sesuai
function getErrorMessage(errorType: string): string
```

### 9. storage.ts
```typescript
// Simpan target terakhir
function saveLastTarget(size: number): void

// Load target terakhir
function getLastTarget(): number | null

// TIDAK untuk menyimpan file
```

## State Management

```typescript
// App-level state
interface AppState {
  selectedFile: File | null;
  targetSize: number; // dalam KB
  targetSizeBytes: number; // targetSize * 1000
  result: CompressionResult | null;
  isCompressing: boolean;
  error: string | null;
  progressMessage: string | null;
}
```

## PWA Configuration

### vite-plugin-pwa Setup

```typescript
// vite.config.ts
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Berkasin - Kompres Foto',
        short_name: 'Berkasin',
        description: 'Kompres foto gratis tanpa upload',
        theme_color: '#3b82f6',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              }
            }
          }
        ]
      }
    })
  ]
});
```

### Service Worker Strategy (Otomatis)
- **Cache-First** untuk aset statis (JS, CSS, icon) - dihandle oleh vite-plugin-pwa
- **Network-First** untuk HTML - dihandle oleh vite-plugin-pwa
- Offline fallback otomatis
- TIDAK perlu buat manifest.json dan service-worker.ts manual

## UI Design Guidelines

### Mobile-First (360px width)
```
┌─────────────────────────────┐
│  [Logo] Berkasin            │
│  Kompres Foto               │
├─────────────────────────────┤
│                             │
│  ┌─────────────────────┐   │
│  │  Pilih Foto         │   │  ← FileInput
│  └─────────────────────┘   │
│                             │
│  Target Ukuran:             │
│  [100KB] [200KB] [500KB]    │  ← Quick buttons
│  atau [____] KB             │  ← Custom input
│                             │
│  ┌─────────────────────┐   │
│  │    KOMPRES FOTO     │   │  ← Action button
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │   [Pratinjau]       │   │
│  │                     │   │  ← Preview
│  │  Sebelum: 2.5 MB    │   │
│  │  Sesudah: 198 KB    │   │
│  │  Hemat: 92%         │   │
│  │                     │   │
│  │  [UNDUH HASIL]      │   │
│  └─────────────────────┘   │
│                             │
├─────────────────────────────┤
│ Dibuat oleh Dimas Darma     │
│ & Tirta Eka. Gratis,        │
│ semoga bermanfaat.          │
└─────────────────────────────┘
```

### Color Scheme (Rekomendasi)
- Primary: Blue (#3b82f6) - untuk button utama
- Success: Green (#10b981) - untuk status berhasil
- Error: Red (#ef4444) - untuk pesan error
- Background: White (#ffffff)
- Text: Gray-900 (#111827)

### Typography
- Heading: text-xl atau text-2xl, font-bold
- Body: text-base
- Small text: text-sm

## Error Handling

### Error Types & Messages

1. **Format tidak didukung**
   - Message: "Format file tidak didukung. Gunakan JPG, PNG, atau WebP."

2. **File rusak**
   - Message: "File tidak bisa dibaca. Pastikan file tidak rusak."

3. **Target terlalu kecil**
   - Message: "Target terlalu kecil. Hasil terkecil yang bisa dibuat: [X] KB. Ini adalah batas kualitas yang masih layak."
   - Tetap tampilkan hasil terkecil
   - Berikan opsi untuk mengunduh

4. **Browser tidak mendukung OffscreenCanvas**
   - Fallback: Gunakan Canvas biasa (tidak di worker)
   - Message: "Browser Anda tidak mendukung fitur terbaru. Proses mungkin sedikit lambat."

5. **HEIC tidak didukung**
   - Message: "File HEIC tidak didukung oleh browser Anda. Silakan konversi ke JPG terlebih dahulu atau gunakan browser lain."

## Browser Compatibility

### Target Browsers
- Chrome/Edge 90+ (Android & Desktop)
- Safari 14+ (iOS & macOS)
- Firefox 90+

### Feature Detection
```typescript
// Cek dukungan OffscreenCanvas
const supportsOffscreenCanvas = typeof OffscreenCanvas !== 'undefined';

// Cek dukungan createImageBitmap
const supportsImageBitmap = typeof createImageBitmap !== 'undefined';

// Cek dukungan Web Workers
const supportsWorkers = typeof Worker !== 'undefined';
```

### Fallback Strategy
Jika OffscreenCanvas tidak didukung (Safari < 16.4):
- Gunakan Canvas biasa di main thread (BUKAN di worker)
- Tampilkan loading indicator yang jelas
- Proses tetap berjalan, UI bisa freeze sebentar untuk foto besar
- Harus ditest dan berfungsi dengan baik
- Deteksi dengan: `typeof OffscreenCanvas !== 'undefined'`

## Testing Strategy (Manual)

### Test Cases

1. **TC-01: Kompresi standar**
   - Upload foto 4 MB
   - Target 200 KB
   - Expected: Hasil ≤ 200.000 byte

2. **TC-02: Foto potret HP**
   - Upload foto potret dari HP
   - Expected: Orientasi tetap benar, tidak berputar

3. **TC-03: File asli sudah kecil**
   - Upload JPG 50 KB
   - Target 200 KB
   - Expected: Return file asli

4. **TC-04: PNG transparan**
   - Upload PNG dengan transparansi
   - Expected: Latar putih ditambahkan

5. **TC-05: Target terlalu kecil**
   - Upload foto 2 MB
   - Target 10 KB
   - Expected: Pesan error + hasil terkecil

6. **TC-06: Format tidak didukung**
   - Upload file .gif atau .heic
   - Expected: Pesan error yang jelas

7. **TC-07: Offline mode**
   - Buka aplikasi
   - Matikan koneksi internet
   - Reload halaman
   - Expected: Aplikasi tetap berjalan

8. **TC-08: Network tab**
   - Buka DevTools → Network
   - Lakukan kompresi
   - Expected: Tidak ada request upload file

## Performance Targets

- Kompresi foto 4 MB: < 5 detik
- UI responsiveness: Tidak freeze saat kompresi
- Initial load: < 2 detik (3G connection)
- Bundle size: < 500 KB (gzipped)

## Security Considerations

1. **No Server Upload**: Semua proses di client
2. **No localStorage for Files**: Hanya simpan preferensi
3. **No Third-party Analytics**: Tanpa tracking
4. **No CDN Dependencies**: Bundle semua dependencies

## Deployment

### Cloudflare Pages Configuration

```yaml
# wrangler.toml atau cloudflare pages setting
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "22"
```

### Build Process
```bash
npm run build
# Output di folder dist/
# Upload ke Cloudflare Pages
```

### Environment
- Node.js: v22.x
- npm: latest

### Environment Variables
Tidak ada environment variables yang diperlukan (purely static).

## Future Considerations (Tahap 2 & 3)

- Tahap 2: Integrasi @cantoo/pdf-lib
- Tahap 3: Canvas manipulation untuk pas foto
- Arsitektur harus modular untuk mudah extend fitur
