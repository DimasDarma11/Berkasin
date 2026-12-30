/**
 * Helper untuk menggunakan Web Worker compression
 * dengan fallback ke main thread jika worker tidak tersedia
 */

import { compressImage, supportsOffscreenCanvas } from './imageCompressor';
import type { CompressionResult, WorkerRequest, WorkerResponse } from '../types';

/**
 * Cek apakah Web Worker tersedia dan OffscreenCanvas support
 */
export function canUseWorker(): boolean {
  return typeof Worker !== 'undefined' && supportsOffscreenCanvas();
}

/**
 * Compress image menggunakan Web Worker jika tersedia,
 * fallback ke main thread jika tidak
 */
export async function compressImageWithWorker(
  file: File,
  targetSizeBytes: number,
  onProgress?: (message: string, percentage?: number) => void
): Promise<CompressionResult> {
  // Jika worker tidak tersedia atau OffscreenCanvas tidak support,
  // gunakan main thread
  if (!canUseWorker()) {
    if (onProgress) {
      onProgress('Memproses kompresi di browser Anda...', 50);
    }
    
    return await compressImage(file, {
      targetSizeBytes,
      imageOrientation: 'from-image',
    });
  }

  // Gunakan Web Worker
  return new Promise((resolve, reject) => {
    // Create worker
    const worker = new Worker(
      new URL('../workers/compressor.worker.ts', import.meta.url),
      { type: 'module' }
    );

    // Setup message handler
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const response = event.data;

      switch (response.type) {
        case 'progress':
          if (onProgress) {
            onProgress(response.message, response.percentage);
          }
          break;

        case 'success':
          worker.terminate();
          resolve(response.result);
          break;

        case 'error':
          worker.terminate();
          reject(new Error(response.message));
          break;
      }
    };

    // Setup error handler
    worker.onerror = (error) => {
      worker.terminate();
      reject(new Error(`Worker error: ${error.message}`));
    };

    // Convert file to ArrayBuffer for transfer
    file.arrayBuffer().then((buffer) => {
      const request: WorkerRequest = {
        type: 'compress',
        fileBuffer: buffer,
        fileName: file.name,
        fileType: file.type,
        targetSizeBytes,
      };

      // Send to worker (transfer ArrayBuffer)
      worker.postMessage(request, [buffer]);
    }).catch((error) => {
      worker.terminate();
      reject(error);
    });
  });
}
