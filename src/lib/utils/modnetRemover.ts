/**
 * MODNet Background Remover
 * Real-time trimap-free portrait matting using Xenova/modnet
 * Smaller and faster than BiRefNet, optimized for browser use
 */

import { AutoModel, AutoProcessor, RawImage } from '@huggingface/transformers';

export interface ModnetResult {
  blob: Blob;
  originalSize: number;
  resultSize: number;
  width: number;
  height: number;
  inferenceTime: number; // milliseconds
  downloadTime: number; // milliseconds
}

export interface ModnetProgress {
  stage: 'downloading' | 'processing' | 'postprocessing' | 'complete';
  message: string;
  progress?: number; // 0-100
}

// Singleton instances to cache model across multiple inferences
let modelInstance: any = null;
let processorInstance: any = null;
let modelLoadTime: number = 0;

/**
 * Initialize and cache the MODNet model
 */
async function ensureModelLoaded(
  onProgress?: (progress: ModnetProgress) => void
): Promise<void> {
  if (modelInstance && processorInstance) {
    return;
  }

  const startTime = performance.now();

  try {
    onProgress?.({
      stage: 'downloading',
      message: 'Mengunduh AI model...',
      progress: 0,
    });

    const model_id = 'Xenova/modnet';

    modelInstance = await AutoModel.from_pretrained(model_id, {
      dtype: 'fp32',
      device: 'wasm',
    });

    processorInstance = await AutoProcessor.from_pretrained(model_id);

    modelLoadTime = performance.now() - startTime;
    console.log(`AI model loaded in ${modelLoadTime.toFixed(0)}ms`);

    onProgress?.({
      stage: 'downloading',
      message: 'Model berhasil dimuat',
      progress: 100,
    });
  } catch (error) {
    console.error('Failed to load AI model:', error);
    throw new Error(`Failed to load model: ${error}`);
  }
}

/**
 * Remove background using MODNet
 */
export async function removeBackgroundModnet(
  file: File,
  onProgress?: (progress: ModnetProgress) => void
): Promise<ModnetResult> {
  const startTotal = performance.now();

  try {
    const startDownload = performance.now();
    await ensureModelLoaded(onProgress);
    const downloadTime = performance.now() - startDownload;

    onProgress?.({
      stage: 'processing',
      message: 'Memproses gambar...',
      progress: 10,
    });

    const startInference = performance.now();

    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });
    const url = URL.createObjectURL(blob);
    const image = await RawImage.fromURL(url);
    URL.revokeObjectURL(url);

    const originalWidth = image.width;
    const originalHeight = image.height;

    onProgress?.({
      stage: 'processing',
      message: 'Memproses dengan AI...',
      progress: 30,
    });

    const { pixel_values } = await processorInstance(image);

    onProgress?.({
      stage: 'processing',
      message: 'Menjalankan AI inference...',
      progress: 50,
    });

    const { output } = await modelInstance({ input: pixel_values });
    const inferenceTime = performance.now() - startInference;

    onProgress?.({
      stage: 'postprocessing',
      message: 'Memproses hasil...',
      progress: 80,
    });

    // Convert output tensor to mask at model resolution and remove isolated noise islands
    const rawMask = RawImage.fromTensor(output[0].mul(255).to('uint8'));
    removeIsolatedNoise(rawMask.data, rawMask.width, rawMask.height);

    // Resize cleaned mask to original dimensions
    const mask = await rawMask.resize(originalWidth, originalHeight);

    const canvas = document.createElement('canvas');
    canvas.width = originalWidth;
    canvas.height = originalHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Canvas context not available');
    }

    const imgData = ctx.createImageData(originalWidth, originalHeight);
    const originalImageData = image.data;
    const maskData = mask.data;
    const channels = image.channels;
    const maskChannels = mask.channels;

    // Apply mask to create transparency with alpha cleanup
    for (let i = 0; i < originalWidth * originalHeight; i++) {
      const pixelIndex = i * 4;
      const srcIndex = i * channels;
      const rawMaskValue = maskData[i * maskChannels];
      const maskValue = cleanAlpha(rawMaskValue);

      if (channels === 1) {
        imgData.data[pixelIndex] = originalImageData[srcIndex];
        imgData.data[pixelIndex + 1] = originalImageData[srcIndex];
        imgData.data[pixelIndex + 2] = originalImageData[srcIndex];
      } else {
        imgData.data[pixelIndex] = originalImageData[srcIndex];
        imgData.data[pixelIndex + 1] = originalImageData[srcIndex + 1];
        imgData.data[pixelIndex + 2] = originalImageData[srcIndex + 2];
      }

      imgData.data[pixelIndex + 3] = maskValue;
    }

    ctx.putImageData(imgData, 0, 0);

    const resultBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create result blob'));
      }, 'image/png', 1.0);
    });

    const totalTime = performance.now() - startTotal;
    console.log(`Background removal complete in ${totalTime.toFixed(0)}ms (inference: ${inferenceTime.toFixed(0)}ms)`);

    onProgress?.({
      stage: 'complete',
      message: 'Selesai!',
      progress: 100,
    });

    return {
      blob: resultBlob,
      originalSize: file.size,
      resultSize: resultBlob.size,
      width: originalWidth,
      height: originalHeight,
      inferenceTime,
      downloadTime,
    };
  } catch (error) {
    console.error('Background removal error:', error);
    throw error;
  }
}

/**
 * Clean up soft alpha matte edges by removing low-opacity haze/shadows
 * and solidifying near-opaque foreground pixels with a smooth transition.
 */
function cleanAlpha(alpha: number, low: number = 35, high: number = 230): number {
  if (alpha <= low) return 0;
  if (alpha >= high) return 255;
  const t = (alpha - low) / (high - low);
  const smoothed = t * t * (3 - 2 * t);
  return Math.round(smoothed * 255);
}

/**
 * Remove small disconnected foreground islands (e.g. background shadows/artifacts)
 * while preserving the main subject and any significant foreground parts.
 */
function removeIsolatedNoise(
  data: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  alphaThreshold: number = 35,
  minRatioToLargest: number = 0.05
): void {
  const total = width * height;
  const labels = new Int32Array(total);
  const queue = new Int32Array(total);
  const componentSizes: number[] = [0];
  let currentLabel = 0;

  for (let i = 0; i < total; i++) {
    if (data[i] <= alphaThreshold || labels[i] !== 0) continue;

    currentLabel++;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    labels[i] = currentLabel;

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % width;
      const y = (idx - x) / width;

      if (x > 0) {
        const left = idx - 1;
        if (data[left] > alphaThreshold && labels[left] === 0) {
          labels[left] = currentLabel;
          queue[tail++] = left;
        }
      }
      if (x < width - 1) {
        const right = idx + 1;
        if (data[right] > alphaThreshold && labels[right] === 0) {
          labels[right] = currentLabel;
          queue[tail++] = right;
        }
      }
      if (y > 0) {
        const up = idx - width;
        if (data[up] > alphaThreshold && labels[up] === 0) {
          labels[up] = currentLabel;
          queue[tail++] = up;
        }
      }
      if (y < height - 1) {
        const down = idx + width;
        if (data[down] > alphaThreshold && labels[down] === 0) {
          labels[down] = currentLabel;
          queue[tail++] = down;
        }
      }
    }

    componentSizes.push(tail);
  }

  if (currentLabel <= 1) return;

  let maxSize = 0;
  for (let l = 1; l <= currentLabel; l++) {
    if (componentSizes[l] > maxSize) {
      maxSize = componentSizes[l];
    }
  }

  const minKeepSize = maxSize * minRatioToLargest;
  for (let i = 0; i < total; i++) {
    const label = labels[i];
    if (label > 0 && componentSizes[label] < minKeepSize) {
      data[i] = 0;
    }
  }
}

export function getModnetInfo() {
  return {
    modelName: 'MODNet',
    modelId: 'Xenova/modnet',
    cached: !!(modelInstance && processorInstance),
    lastLoadTime: modelLoadTime,
    description: 'Real-time trimap-free portrait matting',
  };
}
