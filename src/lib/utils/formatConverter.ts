/**
 * Format Converter
 * Konversi format gambar: JPG ↔ PNG ↔ WebP
 */

export type ImageFormat = 'jpeg' | 'png' | 'webp' | 'gif';
export type InputFormat = ImageFormat | 'heic' | 'heif' | 'bmp' | 'svg';

export interface ConversionResult {
  blob: Blob;
  originalFormat: string;
  targetFormat: ImageFormat;
  originalSize: number;
  convertedSize: number;
  width: number;
  height: number;
  mimeType: string;
  fileName: string;
}

export interface BatchConversionProgress {
  current: number;
  total: number;
  fileName: string;
  status: 'processing' | 'done' | 'error';
}

/**
 * Detect format dari file
 */
export function detectFormat(file: File): InputFormat {
  const type = file.type.toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  
  // Check MIME type first
  if (type === 'image/jpeg' || type === 'image/jpg') return 'jpeg';
  if (type === 'image/png') return 'png';
  if (type === 'image/webp') return 'webp';
  if (type === 'image/gif') return 'gif';
  if (type === 'image/bmp' || type === 'image/x-ms-bmp') return 'bmp';
  if (type === 'image/svg+xml') return 'svg';
  if (type === 'image/heic' || type === 'image/heif') return 'heic';
  
  // Fallback ke extension
  if (ext === 'jpg' || ext === 'jpeg') return 'jpeg';
  if (ext === 'png') return 'png';
  if (ext === 'webp') return 'webp';
  if (ext === 'gif') return 'gif';
  if (ext === 'bmp') return 'bmp';
  if (ext === 'svg') return 'svg';
  if (ext === 'heic' || ext === 'heif') return 'heic';
  
  return 'jpeg'; // Default
}

/**
 * Get format label untuk display
 */
export function getFormatLabel(format: ImageFormat | InputFormat): string {
  const labels: Record<ImageFormat | InputFormat, string> = {
    jpeg: 'JPG',
    png: 'PNG',
    webp: 'WebP',
    gif: 'GIF',
    bmp: 'BMP',
    svg: 'SVG',
    heic: 'HEIC',
    heif: 'HEIF'
  };
  return labels[format] || format.toUpperCase();
}

/**
 * Get MIME type dari format
 */
export function getMimeType(format: ImageFormat): string {
  const mimes: Record<ImageFormat, string> = {
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif'
  };
  return mimes[format];
}

/**
 * Get file extension dari format
 */
export function getFileExtension(format: ImageFormat): string {
  const extensions: Record<ImageFormat, string> = {
    jpeg: 'jpg',
    png: 'png',
    webp: 'webp',
    gif: 'gif'
  };
  return extensions[format];
}

/**
 * Check apakah format bisa dikonversi
 */
export function isSupportedInputFormat(format: InputFormat): boolean {
  const supported: InputFormat[] = ['jpeg', 'png', 'webp', 'gif', 'bmp', 'heic', 'heif', 'svg'];
  return supported.includes(format);
}

/**
 * Get available output formats untuk input format tertentu
 */
export function getAvailableOutputFormats(inputFormat: InputFormat): ImageFormat[] {
  // Semua format input bisa ke semua format output
  return ['jpeg', 'png', 'webp', 'gif'];
}

/**
 * Convert image ke format lain
 * Quality: 0-1 (hanya untuk JPEG dan WebP, PNG lossless)
 */
export async function convertImageFormat(
  file: File,
  targetFormat: ImageFormat,
  quality: number = 0.95,
  onProgress?: (message: string) => void
): Promise<ConversionResult> {
  return new Promise((resolve, reject) => {
    onProgress?.('Memuat gambar...');
    
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      try {
        URL.revokeObjectURL(url);
        
        onProgress?.('Mengkonversi format...');
        
        // Create canvas dengan ukuran asli
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context tidak tersedia'));
          return;
        }
        
        // Draw image ke canvas
        ctx.drawImage(img, 0, 0);
        
        // Convert ke format target
        const mimeType = getMimeType(targetFormat);
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Gagal mengkonversi format'));
              return;
            }
            
            onProgress?.('Selesai!');
            
            const result: ConversionResult = {
              blob,
              originalFormat: detectFormat(file),
              targetFormat,
              originalSize: file.size,
              convertedSize: blob.size,
              width: img.width,
              height: img.height,
              mimeType,
              fileName: file.name.replace(/\.[^/.]+$/, '') + '.' + getFileExtension(targetFormat)
            };
            
            resolve(result);
          },
          mimeType,
          targetFormat === 'png' ? undefined : quality // PNG tidak pakai quality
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
 * Batch convert multiple files
 */
export async function batchConvertImages(
  files: File[],
  targetFormat: ImageFormat,
  quality: number = 0.95,
  onProgress?: (progress: BatchConversionProgress) => void
): Promise<ConversionResult[]> {
  const results: ConversionResult[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    onProgress?.({
      current: i + 1,
      total: files.length,
      fileName: file.name,
      status: 'processing'
    });
    
    try {
      const result = await convertImageFormat(file, targetFormat, quality);
      results.push(result);
      
      onProgress?.({
        current: i + 1,
        total: files.length,
        fileName: file.name,
        status: 'done'
      });
    } catch (error) {
      console.error(`Error converting ${file.name}:`, error);
      onProgress?.({
        current: i + 1,
        total: files.length,
        fileName: file.name,
        status: 'error'
      });
    }
  }
  
  return results;
}

/**
 * Get rekomendasi format berdasarkan karakteristik gambar
 */
export function getFormatRecommendation(hasTransparency: boolean, isPhoto: boolean): {
  format: ImageFormat;
  reason: string;
} {
  if (hasTransparency) {
    return {
      format: 'png',
      reason: 'Gambar memiliki transparansi (PNG/WebP lebih cocok)'
    };
  }
  
  if (isPhoto) {
    return {
      format: 'webp',
      reason: 'Foto dengan kompresi optimal (WebP lebih efisien)'
    };
  }
  
  return {
    format: 'png',
    reason: 'Gambar dengan detail tajam (PNG lossless)'
  };
}

/**
 * Check apakah gambar memiliki transparansi
 */
export async function hasTransparency(file: File): Promise<boolean> {
  // PNG dan WebP bisa punya transparency, JPEG tidak
  if (file.type === 'image/jpeg') return false;
  
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(false);
        return;
      }
      
      ctx.drawImage(img, 0, 0);
      
      try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Check alpha channel (setiap pixel ke-4 adalah alpha)
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 255) {
            resolve(true);
            return;
          }
        }
        
        resolve(false);
      } catch (error) {
        // CORS atau error lain
        resolve(false);
      }
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };
    
    img.src = url;
  });
}
