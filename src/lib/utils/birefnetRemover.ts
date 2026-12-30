/**
 * BiRefNet-Lite Background Remover
 * PoC implementation using Transformers.js
 * 
 * Note: Using WASM backend instead of WebGPU due to storage buffer limitations.
 * BiRefNet-Lite requires 17 storage buffers but WebGPU has a limit of 16 per shader stage.
 */

import { AutoModel, AutoProcessor, RawImage, type Tensor } from '@huggingface/transformers';

export interface BiRefNetResult {
  blob: Blob;
  originalSize: number;
  resultSize: number;
  width: number;
  height: number;
  inferenceTime: number; // milliseconds
  downloadTime: number; // milliseconds
  peakMemory: number; // bytes (estimated)
}

export interface BiRefNetProgress {
  stage: 'downloading' | 'processing' | 'postprocessing' | 'complete';
  message: string;
  progress?: number; // 0-100
}

// Singleton instances to cache model across multiple inferences
let modelInstance: any = null;
let processorInstance: any = null;
let modelLoadTime: number = 0;

/**
 * Initialize and cache the BiRefNet model
 */
async function ensureModelLoaded(
  onProgress?: (progress: BiRefNetProgress) => void
): Promise<void> {
  if (modelInstance && processorInstance) {
    console.log('Using cached BiRefNet model');
    return;
  }

  const startTime = performance.now();
  
  try {
    onProgress?.({
      stage: 'downloading',
      message: 'Mengunduh BiRefNet model...',
      progress: 0
    });

    const model_id = 'onnx-community/BiRefNet_lite';
    
    // Load model and processor
    // Use WASM for broader compatibility (WebGPU has storage buffer limitations)
    modelInstance = await AutoModel.from_pretrained(model_id, { 
      dtype: 'fp32',
      device: 'wasm',
    });
    
    processorInstance = await AutoProcessor.from_pretrained(model_id);
    
    modelLoadTime = performance.now() - startTime;
    
    console.log(`BiRefNet model loaded in ${modelLoadTime.toFixed(0)}ms`);
    
    onProgress?.({
      stage: 'downloading',
      message: 'Model berhasil dimuat',
      progress: 100
    });
  } catch (error) {
    console.error('Failed to load BiRefNet model:', error);
    throw new Error(`Failed to load model: ${error}`);
  }
}

/**
 * Remove background using BiRefNet-Lite
 */
export async function removeBackgroundBiRefNet(
  file: File,
  onProgress?: (progress: BiRefNetProgress) => void
): Promise<BiRefNetResult> {
  const startTotal = performance.now();
  
  try {
    // Stage 1: Ensure model is loaded
    const startDownload = performance.now();
    await ensureModelLoaded(onProgress);
    const downloadTime = performance.now() - startDownload;
    
    // Stage 2: Load and preprocess image
    onProgress?.({
      stage: 'processing',
      message: 'Memproses gambar...',
      progress: 10
    });
    
    const startInference = performance.now();
    
    // Convert File to RawImage
    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });
    const url = URL.createObjectURL(blob);
    const image = await RawImage.fromURL(url);
    URL.revokeObjectURL(url);
    
    const originalWidth = image.width;
    const originalHeight = image.height;
    
    console.log(`Input image: ${originalWidth}x${originalHeight}`);
    
    // Preprocess image
    onProgress?.({
      stage: 'processing',
      message: 'Memproses dengan AI...',
      progress: 30
    });
    
    const { pixel_values } = await processorInstance(image);
    
    // Run inference
    onProgress?.({
      stage: 'processing',
      message: 'Menjalankan AI inference...',
      progress: 50
    });
    
    const { output } = await modelInstance({ input_image: pixel_values });
    
    const inferenceTime = performance.now() - startInference;
    
    // Stage 3: Post-process output
    onProgress?.({
      stage: 'postprocessing',
      message: 'Memproses hasil...',
      progress: 80
    });
    
    // Convert output tensor to mask
    // Apply sigmoid and scale to 0-255
    const maskTensor = output[0].sigmoid().mul(255).to('uint8');
    
    // Convert tensor to RawImage and resize to original dimensions
    const mask = await RawImage.fromTensor(maskTensor).resize(
      originalWidth,
      originalHeight
    );
    
    // Create transparent PNG
    const canvas = document.createElement('canvas');
    canvas.width = originalWidth;
    canvas.height = originalHeight;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Canvas context not available');
    }
    
    // Draw original image
    const imgData = ctx.createImageData(originalWidth, originalHeight);
    const originalImageData = image.data;
    const maskData = mask.data;
    
    // Apply mask to create transparency
    for (let i = 0; i < originalWidth * originalHeight; i++) {
      const pixelIndex = i * 4;
      const maskValue = maskData[i]; // 0-255
      
      // Copy RGB from original
      imgData.data[pixelIndex] = originalImageData[pixelIndex]; // R
      imgData.data[pixelIndex + 1] = originalImageData[pixelIndex + 1]; // G
      imgData.data[pixelIndex + 2] = originalImageData[pixelIndex + 2]; // B
      
      // Apply mask as alpha
      imgData.data[pixelIndex + 3] = maskValue; // A
    }
    
    ctx.putImageData(imgData, 0, 0);
    
    // Convert canvas to Blob
    const resultBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create result blob'));
      }, 'image/png', 1.0);
    });
    
    const totalTime = performance.now() - startTotal;
    
    console.log(`BiRefNet processing complete in ${totalTime.toFixed(0)}ms (inference: ${inferenceTime.toFixed(0)}ms)`);
    
    onProgress?.({
      stage: 'complete',
      message: 'Selesai!',
      progress: 100
    });
    
    // Estimate peak memory (rough estimate based on model size + image processing)
    const estimatedPeakMemory = 500 * 1024 * 1024; // 500MB estimate
    
    return {
      blob: resultBlob,
      originalSize: file.size,
      resultSize: resultBlob.size,
      width: originalWidth,
      height: originalHeight,
      inferenceTime: inferenceTime,
      downloadTime: downloadTime,
      peakMemory: estimatedPeakMemory,
    };
  } catch (error) {
    console.error('BiRefNet processing error:', error);
    throw error;
  }
}

/**
 * Get model info
 */
export function getBiRefNetInfo() {
  return {
    modelName: 'BiRefNet-Lite',
    modelId: 'onnx-community/BiRefNet_lite',
    cached: !!(modelInstance && processorInstance),
    lastLoadTime: modelLoadTime,
  };
}
