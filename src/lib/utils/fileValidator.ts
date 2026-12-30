import type { CompressionErrorType } from '../types';

/**
 * Validasi format file gambar yang didukung
 * Supported: image/jpeg, image/png, image/webp, image/gif, image/bmp, image/svg+xml, image/heic, image/heif
 */
export function isValidImageFormat(file: File): boolean {
  const supportedFormats = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/bmp',
    'image/x-ms-bmp',
    'image/svg+xml',
    'image/heic',
    'image/heif'
  ];
  
  // Check MIME type
  if (supportedFormats.includes(file.type)) return true;
  
  // Fallback: check extension
  const ext = file.name.split('.').pop()?.toLowerCase();
  const supportedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'heic', 'heif'];
  return supportedExts.includes(ext || '');
}

/**
 * Validasi apakah file bisa dibaca sebagai gambar
 * Mencoba load image untuk deteksi file rusak
 */
export async function validateImageFile(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(true);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };

    img.src = url;
  });
}

/**
 * Generate pesan error yang sesuai dalam Bahasa Indonesia
 */
export function getErrorMessage(errorType: CompressionErrorType): string {
  const messages: Record<CompressionErrorType, string> = {
    unsupported_format: 'Format file tidak didukung. Gunakan JPG, PNG, WebP, GIF, BMP, SVG, atau HEIC.',
    corrupted_file: 'File tidak bisa dibaca. Pastikan file tidak rusak.',
    target_too_small: 'Target terlalu kecil. Hasil terkecil yang bisa dibuat akan ditampilkan.',
    browser_not_supported: 'Browser Anda tidak mendukung fitur terbaru. Proses mungkin sedikit lambat.',
    unknown_error: 'Terjadi kesalahan. Silakan coba lagi.',
  };

  return messages[errorType];
}

/**
 * Cek apakah browser mendukung HEIC format
 * HEIC tidak didukung di sebagian besar browser (hanya Safari)
 */
export function isHEICFile(file: File): boolean {
  return file.type === 'image/heic' || 
         file.type === 'image/heif' ||
         file.name.toLowerCase().endsWith('.heic') ||
         file.name.toLowerCase().endsWith('.heif');
}

/**
 * Get warning message untuk HEIC (bukan error, karena bisa dikonversi)
 */
export function getHEICWarningMessage(): string {
  return 'File HEIC akan dikonversi. Format ini dari iPhone/iPad.';
}

/**
 * Validasi lengkap file sebelum kompresi/konversi
 * Returns error message jika invalid, null jika valid
 * HEIC tidak lagi dianggap error, hanya warning
 */
export async function validateFile(file: File): Promise<string | null> {
  // Cek format yang didukung
  if (!isValidImageFormat(file)) {
    return getErrorMessage('unsupported_format');
  }

  // HEIC bisa diproses (browser akan handle via Image object)
  // Skip validasi untuk HEIC karena browser modern bisa decode HEIC
  if (isHEICFile(file)) {
    return null; // Valid, akan ada warning terpisah di UI
  }

  // Cek file rusak (skip untuk SVG karena tidak bisa load sebagai Image)
  if (file.type !== 'image/svg+xml') {
    const isValid = await validateImageFile(file);
    if (!isValid) {
      return getErrorMessage('corrupted_file');
    }
  }

  return null; // Valid
}
