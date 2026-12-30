import type { CompressionOptions, CompressionResult } from '../types';

const KB = 1000; // 1 KB = 1000 byte (bukan 1024)
const MIN_DIMENSION = 600; // Sisi terpanjang minimal
const MIN_QUALITY = 0.5;
const MAX_QUALITY = 0.95;
const DIMENSION_REDUCTION_FACTOR = 0.9; // Kecilkan 10%
const BINARY_SEARCH_ITERATIONS = 10;

/**
 * Cek apakah OffscreenCanvas tersedia
 */
export function supportsOffscreenCanvas(): boolean {
  return typeof OffscreenCanvas !== 'undefined';
}

/**
 * Encode gambar ke JPEG dengan kualitas tertentu
 * Fallback ke Canvas biasa jika OffscreenCanvas tidak tersedia
 */
async function encodeImage(
  imageBitmap: ImageBitmap,
  width: number,
  height: number,
  quality: number
): Promise<Blob> {
  if (supportsOffscreenCanvas()) {
    // Gunakan OffscreenCanvas (lebih cepat)
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get 2d context');

    ctx.drawImage(imageBitmap, 0, 0, width, height);
    return await canvas.convertToBlob({
      type: 'image/jpeg',
      quality,
    });
  } else {
    // Fallback: Canvas biasa (Safari < 16.4)
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get 2d context');

    ctx.drawImage(imageBitmap, 0, 0, width, height);

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to convert canvas to blob'));
        },
        'image/jpeg',
        quality
      );
    });
  }
}

/**
 * Binary search untuk menemukan kualitas optimal
 * Hanya dipanggil jika hasil quality 0.5 sudah < target
 */
async function findOptimalQuality(
  imageBitmap: ImageBitmap,
  width: number,
  height: number,
  targetSize: number
): Promise<{ blob: Blob; quality: number }> {
  let minQuality = MIN_QUALITY;
  let maxQuality = MAX_QUALITY;
  let bestBlob: Blob | null = null;
  let bestQuality = MIN_QUALITY;

  for (let i = 0; i < BINARY_SEARCH_ITERATIONS; i++) {
    const midQuality = (minQuality + maxQuality) / 2;
    const blob = await encodeImage(imageBitmap, width, height, midQuality);

    if (blob.size <= targetSize) {
      // Hasil masih di bawah target, coba quality lebih tinggi
      bestBlob = blob;
      bestQuality = midQuality;
      minQuality = midQuality;
    } else {
      // Hasil di atas target, turunkan quality
      maxQuality = midQuality;
    }

    // Stop jika range sudah sangat kecil
    if (maxQuality - minQuality < 0.01) break;
  }

  // Jika tidak ada bestBlob (semua di atas target), gunakan minQuality
  if (!bestBlob) {
    bestBlob = await encodeImage(imageBitmap, width, height, MIN_QUALITY);
    bestQuality = MIN_QUALITY;
  }

  return { blob: bestBlob, quality: bestQuality };
}

/**
 * Hitung dimensi baru setelah scaling
 * Jaga aspect ratio
 */
function calculateScaledDimensions(
  currentWidth: number,
  currentHeight: number,
  scaleFactor: number
): { width: number; height: number } {
  return {
    width: Math.floor(currentWidth * scaleFactor),
    height: Math.floor(currentHeight * scaleFactor),
  };
}

/**
 * Cek apakah dimensi bisa dikecilkan
 * Sisi terpanjang harus > MIN_DIMENSION
 */
function canReduceDimension(width: number, height: number): boolean {
  const longestSide = Math.max(width, height);
  return longestSide > MIN_DIMENSION;
}

/**
 * Tambahkan background putih untuk PNG transparan
 */
async function addWhiteBackground(imageBitmap: ImageBitmap): Promise<ImageBitmap> {
  if (supportsOffscreenCanvas()) {
    const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return imageBitmap;

    // Fill white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imageBitmap, 0, 0);

    return await createImageBitmap(canvas);
  } else {
    // Fallback
    const canvas = document.createElement('canvas');
    canvas.width = imageBitmap.width;
    canvas.height = imageBitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return imageBitmap;

    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imageBitmap, 0, 0);

    return await createImageBitmap(canvas);
  }
}

/**
 * Compress image dengan algoritma:
 * 1. Cek jika sudah JPG dan < target → return original
 * 2. Load dengan createImageBitmap (orientation corrected)
 * 3. Add white background jika PNG transparan
 * 4. Encode quality 0.5
 * 5. Loop: Jika > target dan bisa kecilkan dimensi → kecilkan 10% dan encode lagi
 * 6. Jika hasil 0.5 < target → binary search untuk quality optimal
 * 7. Return hasil (TIDAK PERNAH null)
 */
export async function compressImage(
  file: File,
  options: CompressionOptions
): Promise<CompressionResult> {
  const originalSize = file.size;
  const targetSize = options.targetSizeBytes;

  // 1. Cek jika sudah JPG dan < target
  if (file.type === 'image/jpeg' && originalSize <= targetSize) {
    return {
      blob: file,
      originalSize,
      compressedSize: originalSize,
      width: 0, // Will be filled by caller if needed
      height: 0,
      quality: 1.0,
      isOriginal: true,
    };
  }

  // 2. Load image dengan orientation correction
  const imageBitmap = await createImageBitmap(file, {
    imageOrientation: options.imageOrientation,
  });

  let processedBitmap = imageBitmap;

  // 3. Add white background untuk PNG transparan
  if (file.type === 'image/png') {
    processedBitmap = await addWhiteBackground(imageBitmap);
  }

  let currentWidth = processedBitmap.width;
  let currentHeight = processedBitmap.height;

  // 4. Encode dengan quality 0.5
  let blob = await encodeImage(processedBitmap, currentWidth, currentHeight, MIN_QUALITY);

  // 5. Loop dimension reduction jika hasil masih > target
  while (blob.size > targetSize && canReduceDimension(currentWidth, currentHeight)) {
    const scaled = calculateScaledDimensions(
      currentWidth,
      currentHeight,
      DIMENSION_REDUCTION_FACTOR
    );
    currentWidth = scaled.width;
    currentHeight = scaled.height;

    blob = await encodeImage(processedBitmap, currentWidth, currentHeight, MIN_QUALITY);
  }

  let finalQuality = MIN_QUALITY;
  let warning: string | undefined;

  // 6. Jika hasil < target, cari quality optimal dengan binary search
  if (blob.size <= targetSize) {
    const optimal = await findOptimalQuality(
      processedBitmap,
      currentWidth,
      currentHeight,
      targetSize
    );
    blob = optimal.blob;
    finalQuality = optimal.quality;
  } else {
    // Hasil masih > target meskipun sudah dimensi minimal
    // Set warning tapi tetap return hasil
    const resultSizeKB = Math.ceil(blob.size / KB);
    warning = `Target terlalu kecil. Hasil terkecil yang bisa dibuat: ${resultSizeKB} KB. Ini adalah batas kualitas yang masih layak.`;
  }

  // 7. Return result (TIDAK PERNAH null)
  return {
    blob,
    originalSize,
    compressedSize: blob.size,
    width: currentWidth,
    height: currentHeight,
    quality: finalQuality,
    isOriginal: false,
    warning,
  };
}
