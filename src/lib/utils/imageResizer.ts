/**
 * Image Resizer
 * Ubah ukuran/dimensi gambar dengan maintain aspect ratio
 */

export interface ResizeResult {
  blob: Blob;
  originalWidth: number;
  originalHeight: number;
  newWidth: number;
  newHeight: number;
  originalSize: number;
  newSize: number;
  format: string;
}

export interface ResizeOptions {
  width?: number;
  height?: number;
  maintainAspectRatio?: boolean;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
}

export interface ResizePreset {
  id: string;
  name: string;
  width: number;
  height: number;
  description: string;
}

export const RESIZE_PRESETS: ResizePreset[] = [
  { id: 'instagram-square', name: 'Instagram Square', width: 1080, height: 1080, description: 'Post kotak' },
  { id: 'instagram-portrait', name: 'Instagram Portrait', width: 1080, height: 1350, description: 'Post portrait' },
  { id: 'instagram-landscape', name: 'Instagram Landscape', width: 1080, height: 566, description: 'Post landscape' },
  { id: 'instagram-story', name: 'Instagram Story', width: 1080, height: 1920, description: 'Story/Reels' },
  { id: 'facebook-cover', name: 'Facebook Cover', width: 820, height: 312, description: 'Cover photo' },
  { id: 'twitter-header', name: 'Twitter Header', width: 1500, height: 500, description: 'Header banner' },
  { id: 'youtube-thumbnail', name: 'YouTube Thumbnail', width: 1280, height: 720, description: 'Video thumbnail' },
  { id: 'hd-720', name: 'HD 720p', width: 1280, height: 720, description: 'Standard HD' },
  { id: 'hd-1080', name: 'Full HD 1080p', width: 1920, height: 1080, description: 'Full HD' },
  { id: 'custom', name: 'Custom', width: 0, height: 0, description: 'Ukuran kustom' },
];

/**
 * Calculate new dimensions berdasarkan aspect ratio
 */
export function calculateAspectRatio(
  originalWidth: number,
  originalHeight: number,
  targetWidth?: number,
  targetHeight?: number
): { width: number; height: number } {
  const aspectRatio = originalWidth / originalHeight;

  // Jika hanya width yang diset
  if (targetWidth && !targetHeight) {
    return {
      width: targetWidth,
      height: Math.round(targetWidth / aspectRatio)
    };
  }

  // Jika hanya height yang diset
  if (targetHeight && !targetWidth) {
    return {
      width: Math.round(targetHeight * aspectRatio),
      height: targetHeight
    };
  }

  // Jika keduanya diset, gunakan yang fit
  if (targetWidth && targetHeight) {
    return { width: targetWidth, height: targetHeight };
  }

  // Default: return original
  return { width: originalWidth, height: originalHeight };
}

/**
 * Get format dari file
 */
function getImageFormat(file: File): 'jpeg' | 'png' | 'webp' {
  if (file.type === 'image/png') return 'png';
  if (file.type === 'image/webp') return 'webp';
  return 'jpeg'; // Default
}

/**
 * Get MIME type dari format
 */
function getMimeType(format: 'jpeg' | 'png' | 'webp'): string {
  const mimes = {
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp'
  };
  return mimes[format];
}

/**
 * Resize image dengan options
 */
export async function resizeImage(
  file: File,
  options: ResizeOptions,
  onProgress?: (message: string) => void
): Promise<ResizeResult> {
  return new Promise((resolve, reject) => {
    onProgress?.('Memuat gambar...');

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      try {
        URL.revokeObjectURL(url);

        const originalWidth = img.width;
        const originalHeight = img.height;

        onProgress?.('Mengubah ukuran...');

        // Calculate dimensions
        let newWidth = options.width || originalWidth;
        let newHeight = options.height || originalHeight;

        if (options.maintainAspectRatio) {
          const calculated = calculateAspectRatio(
            originalWidth,
            originalHeight,
            options.width,
            options.height
          );
          newWidth = calculated.width;
          newHeight = calculated.height;
        }

        // Validasi: minimal 1px
        newWidth = Math.max(1, Math.round(newWidth));
        newHeight = Math.max(1, Math.round(newHeight));

        // Create canvas dengan ukuran baru
        const canvas = document.createElement('canvas');
        canvas.width = newWidth;
        canvas.height = newHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context tidak tersedia'));
          return;
        }

        // Draw image dengan ukuran baru (high quality)
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, newWidth, newHeight);

        // Convert ke blob
        const format = options.format || getImageFormat(file);
        const quality = options.quality !== undefined ? options.quality : 0.92;
        const mimeType = getMimeType(format);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Gagal mengubah ukuran'));
              return;
            }

            onProgress?.('Selesai!');

            const result: ResizeResult = {
              blob,
              originalWidth,
              originalHeight,
              newWidth,
              newHeight,
              originalSize: file.size,
              newSize: blob.size,
              format
            };

            resolve(result);
          },
          mimeType,
          format === 'png' ? undefined : quality
        );
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gagal memuat gambar'));
    };

    img.src = url;
  });
}

/**
 * Batch resize multiple images
 */
export async function batchResizeImages(
  files: File[],
  options: ResizeOptions,
  onProgress?: (current: number, total: number, fileName: string) => void
): Promise<ResizeResult[]> {
  const results: ResizeResult[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    onProgress?.(i + 1, files.length, file.name);

    try {
      const result = await resizeImage(file, options);
      results.push(result);
    } catch (error) {
      console.error(`Error resizing ${file.name}:`, error);
    }
  }

  return results;
}
