/**
 * Web Worker untuk Image Compression
 * Menjalankan kompresi di background thread agar UI tetap responsif
 */

import { compressImage } from '../utils/imageCompressor';
import type { WorkerRequest, WorkerResponse } from '../types';

// Listen untuk messages dari main thread
self.addEventListener('message', async (event: MessageEvent<WorkerRequest>) => {
  const { type, fileBuffer, fileName, fileType, targetSizeBytes } = event.data;

  if (type !== 'compress') {
    sendError('Invalid message type');
    return;
  }

  try {
    // Send progress update
    sendProgress('Memuat gambar...');

    // Convert ArrayBuffer back to File
    const blob = new Blob([fileBuffer], { type: fileType });
    const file = new File([blob], fileName, { type: fileType });

    // Send progress update
    sendProgress('Memproses kompresi...', 10);

    // Perform compression
    const result = await compressImage(file, {
      targetSizeBytes,
      imageOrientation: 'from-image',
    });

    // Send progress update
    sendProgress('Menyelesaikan...', 90);

    // Convert blob to ArrayBuffer for transfer
    const resultBuffer = await result.blob.arrayBuffer();

    // Send success result
    sendSuccess({
      blobBuffer: resultBuffer,
      blobType: result.blob.type,
      originalSize: result.originalSize,
      compressedSize: result.compressedSize,
      width: result.width,
      height: result.height,
      quality: result.quality,
      isOriginal: result.isOriginal,
      warning: result.warning,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error occurred';
    sendError(`Gagal mengompresi gambar: ${message}`);
  }
});

/**
 * Send progress update to main thread
 */
function sendProgress(message: string, percentage?: number): void {
  const response: WorkerResponse = {
    type: 'progress',
    message,
    percentage,
  };
  self.postMessage(response);
}

/**
 * Send success result to main thread
 */
function sendSuccess(data: {
  blobBuffer: ArrayBuffer;
  blobType: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  quality: number;
  isOriginal: boolean;
  warning?: string;
}): void {
  const response: WorkerResponse = {
    type: 'success',
    result: {
      blob: new Blob([data.blobBuffer], { type: data.blobType }),
      originalSize: data.originalSize,
      compressedSize: data.compressedSize,
      width: data.width,
      height: data.height,
      quality: data.quality,
      isOriginal: data.isOriginal,
      warning: data.warning,
    },
  };
  
  // Transfer ArrayBuffer to avoid copying (using correct overload)
  self.postMessage(response, { transfer: [data.blobBuffer] } as any);
}

/**
 * Send error to main thread
 */
function sendError(message: string): void {
  const response: WorkerResponse = {
    type: 'error',
    message,
  };
  self.postMessage(response);
}

// Log worker initialization
console.log('🔧 Compressor Worker initialized');
