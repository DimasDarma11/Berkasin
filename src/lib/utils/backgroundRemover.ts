/**
 * Background Remover
 * Remove background from images using AI
 */

import { removeBackground, preload } from '@imgly/background-removal';

export interface RemoveBackgroundOptions {
  backgroundColor?: string; // Hex color untuk background baru, atau 'transparent'
  quality?: number; // 0-1 untuk output quality
}

export interface RemoveBackgroundResult {
  blob: Blob;
  originalSize: number;
  resultSize: number;
  width: number;
  height: number;
}

export interface RemovalProgress {
  stage: 'preparing' | 'downloading' | 'processing' | 'finalizing';
  message: string;
}

// Config optimized: balance antara speed dan quality + fallback
const optimizedConfig: any = {
  debug: false,
  model: 'medium', // Model medium - akurasi tinggi
  proxyToWorker: false, // DISABLE worker - prevent fetch issues
  output: {
    format: 'image/png',
    quality: 0.9,
  },
  // TIDAK set device - biarkan library auto-detect dan fallback
};

// Flag untuk track apakah model sudah di-preload
let isModelPreloaded = false;

/**
 * Preload AI model untuk menghindari download saat pertama kali proses
 * Panggil ini saat app pertama kali load
 */
export async function preloadModel(
  onProgress?: (progress: RemovalProgress) => void
): Promise<void> {
  if (isModelPreloaded) return;
  
  try {
    onProgress?.({
      stage: 'downloading',
      message: 'Mengunduh AI model...',
    });
    
    await preload(optimizedConfig);
    isModelPreloaded = true;
    
    onProgress?.({
      stage: 'downloading',
      message: 'Model berhasil dimuat',
    });
  } catch (error) {
    console.error('Failed to preload model:', error);
    // Tidak throw error, biar bisa retry saat proses removal
  }
}

/**
 * Resize image untuk proses AI (optimized untuk speed)
 */
async function resizeForProcessing(file: File, maxDimension: number = 800): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    // Timeout untuk prevent hang
    const timeout = setTimeout(() => {
      URL.revokeObjectURL(url);
      reject(new Error('Timeout saat memuat gambar. File terlalu besar atau koneksi lambat.'));
    }, 30000); // 30 second timeout
    
    img.onload = () => {
      clearTimeout(timeout);
      URL.revokeObjectURL(url);
      
      const { width, height } = img;
      
      console.log(`Original image: ${width}x${height}, size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
      
      // ALWAYS resize untuk consistency (force 800px max)
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      
      // Jika ratio >= 1, berarti gambar sudah kecil, pakai original
      if (ratio >= 1) {
        console.log('Image already smaller than target, using original');
        resolve(file);
        return;
      }
      
      // Resize ke 800px max
      const newWidth = Math.round(width * ratio);
      const newHeight = Math.round(height * ratio);
      
      try {
        const canvas = document.createElement('canvas');
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        const ctx = canvas.getContext('2d', { 
          willReadFrequently: false,
          alpha: true 
        });
        
        if (!ctx) {
          console.warn('Canvas context not available, using original');
          resolve(file);
          return;
        }
        
        // High quality resize
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
        
        canvas.toBlob((blob) => {
          if (!blob) {
            console.warn('Failed to create blob, using original');
            resolve(file);
            return;
          }
          
          const resizedFile = new File([blob], file.name, {
            type: file.type,
            lastModified: Date.now()
          });
          
          console.log(`Resized: ${width}x${height} → ${newWidth}x${newHeight} (${(blob.size / 1024 / 1024).toFixed(2)} MB)`);
          resolve(resizedFile);
        }, file.type, 0.9);
      } catch (err) {
        console.error('Resize error:', err);
        // Jika resize gagal (biasanya karena memory), reject dengan pesan jelas
        reject(new Error('File terlalu besar untuk diproses. Coba gunakan foto dengan ukuran lebih kecil.'));
      }
    };
    
    img.onerror = (err) => {
      clearTimeout(timeout);
      URL.revokeObjectURL(url);
      console.error('Image load error:', err);
      reject(new Error('Gagal memuat gambar. File mungkin corrupt atau format tidak didukung.'));
    };
    
    img.src = url;
  });
}
/**
 * Remove background dengan hybrid optimization + mobile detection
 */
export async function removeImageBackground(
  file: File,
  options: RemoveBackgroundOptions = {},
  onProgress?: (progress: RemovalProgress) => void
): Promise<RemoveBackgroundResult> {
  const { backgroundColor = 'transparent', quality = 0.95 } = options;

  try {
    // Stage 1: Preparing - Resize adaptive (mobile: 1024px, desktop: 1536px)
    onProgress?.({
      stage: 'preparing',
      message: 'Mempersiapkan gambar...',
    });

    const processFile = await resizeForProcessing(file, 800);
    
    console.log('Processing file size:', processFile.size, 'bytes');

    // Stage 2: AI Processing dengan model medium
    onProgress?.({
      stage: 'processing',
      message: 'Memproses dengan AI...',
    });

    // Hybrid config: model medium + worker + GPU
    const result = await removeBackground(processFile, optimizedConfig);

    console.log('AI processing completed');

    // Stage 3: Finalizing
    onProgress?.({
      stage: 'finalizing',
      message: 'Menyelesaikan...',
    });

    // Convert result to Blob
    let resultBlob: Blob;
    if (result instanceof Blob) {
      resultBlob = result;
    } else if (typeof result === 'string') {
      const response = await fetch(result);
      resultBlob = await response.blob();
    } else {
      throw new Error('Unexpected result type from removeBackground');
    }

    // Apply background color jika diperlukan
    let finalBlob = resultBlob;
    
    if (backgroundColor !== 'transparent') {
      console.log('Adding background color:', backgroundColor);
      finalBlob = await addBackgroundColor(resultBlob, backgroundColor);
    }

    // Get dimensions
    const blobUrl = URL.createObjectURL(finalBlob);
    const img = await loadImage(blobUrl);

    onProgress?.({
      stage: 'finalizing',
      message: 'Selesai!',
    });

    return {
      blob: finalBlob,
      originalSize: file.size,
      resultSize: finalBlob.size,
      width: img.width,
      height: img.height
    };
  } catch (error) {
    console.error('Background removal error:', error);
    throw error;
  }
}

/**
 * Add solid color background to transparent image
 */
async function addBackgroundColor(blob: Blob, color: string): Promise<Blob> {
  // Validasi blob
  if (!blob || !(blob instanceof Blob)) {
    throw new Error('Invalid blob provided to addBackgroundColor');
  }
  
  const blobUrl = URL.createObjectURL(blob);
  
  try {
    const img = await loadImage(blobUrl);
    
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');
    
    // Fill background color
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw image with transparency on top
    ctx.drawImage(img, 0, 0);
    
    // Convert to blob
    return new Promise((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create blob'));
      }, 'image/png', 0.95);
    });
  } finally {
    // Always cleanup URL
    URL.revokeObjectURL(blobUrl);
  }
}

/**
 * Load image as HTMLImageElement
 */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}
