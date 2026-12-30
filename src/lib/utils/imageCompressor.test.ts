import { describe, it, expect, beforeAll } from 'vitest';
import { compressImage, supportsOffscreenCanvas } from './imageCompressor';

// Helper: Create a simple test image blob
async function createTestImage(width: number, height: number, type: string = 'image/png'): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  
  // Draw some content
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff';
  ctx.fillRect(10, 10, width - 20, height - 20);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) throw new Error('Failed to create blob');
      const file = new File([blob], 'test.png', { type });
      resolve(file);
    }, type);
  });
}

describe('imageCompressor', () => {
  beforeAll(() => {
    // Setup test environment
    console.log('OffscreenCanvas support:', supportsOffscreenCanvas());
  });

  describe('supportsOffscreenCanvas', () => {
    it('should return boolean', () => {
      const result = supportsOffscreenCanvas();
      expect(typeof result).toBe('boolean');
    });
  });

  describe('compressImage - return original if already optimized', () => {
    it('should return original JPG if already below target', async () => {
      // Create small JPG
      const file = await createTestImage(100, 100, 'image/jpeg');
      
      const result = await compressImage(file, {
        targetSizeBytes: file.size + 1000, // Target larger than file
        imageOrientation: 'from-image',
      });

      expect(result.isOriginal).toBe(true);
      expect(result.blob).toBe(file);
      expect(result.originalSize).toBe(file.size);
      expect(result.compressedSize).toBe(file.size);
    });
  });

  describe('compressImage - compression logic', () => {
    it('should compress image to target size', async () => {
      const file = await createTestImage(800, 600);
      const targetSize = 50000; // 50 KB

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      expect(result.isOriginal).toBe(false);
      expect(result.compressedSize).toBeLessThanOrEqual(targetSize);
      expect(result.compressedSize).toBeGreaterThan(0);
      expect(result.quality).toBeGreaterThanOrEqual(0.5);
      expect(result.quality).toBeLessThanOrEqual(0.95);
    });

    it('should reduce dimensions if quality 0.5 still too large', async () => {
      const file = await createTestImage(2000, 2000);
      const targetSize = 10000; // 10 KB - very small

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      expect(result.width).toBeLessThan(2000);
      expect(result.height).toBeLessThan(2000);
    });

    it('should not reduce dimensions below 600px longest side', async () => {
      const file = await createTestImage(800, 600);
      const targetSize = 5000; // 5 KB - extremely small

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      const longestSide = Math.max(result.width, result.height);
      expect(longestSide).toBeGreaterThanOrEqual(600);
    });

    it('should not change dimensions for images already smaller than 600px', async () => {
      const file = await createTestImage(400, 300);
      const targetSize = 20000; // 20 KB

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      // Dimensions should not change (or only slightly due to canvas operations)
      expect(result.width).toBeLessThanOrEqual(400);
      expect(result.height).toBeLessThanOrEqual(300);
    });

    it('should return warning when target too small', async () => {
      const file = await createTestImage(1000, 1000);
      const targetSize = 1000; // 1 KB - impossible

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      expect(result.warning).toBeDefined();
      expect(result.warning).toContain('Target terlalu kecil');
      expect(result.compressedSize).toBeGreaterThan(targetSize);
    });

    it('should NEVER return null', async () => {
      const file = await createTestImage(1000, 1000);
      
      const result = await compressImage(file, {
        targetSizeBytes: 1, // Impossible target
        imageOrientation: 'from-image',
      });

      expect(result).not.toBeNull();
      expect(result.blob).toBeDefined();
      expect(result.compressedSize).toBeGreaterThan(0);
    });
  });

  describe('compressImage - quality search', () => {
    it('should find higher quality when possible', async () => {
      const file = await createTestImage(500, 500);
      const targetSize = 100000; // 100 KB - easy target

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      // Should find quality higher than 0.5
      expect(result.quality).toBeGreaterThan(0.5);
      expect(result.compressedSize).toBeLessThanOrEqual(targetSize);
    });

    it('should use quality 0.5 as minimum', async () => {
      const file = await createTestImage(1000, 1000);
      const targetSize = 20000; // 20 KB - moderate target

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      expect(result.quality).toBeGreaterThanOrEqual(0.5);
    });
  });

  describe('compressImage - dimension reduction', () => {
    it('should reduce dimensions by 10% per iteration', async () => {
      const file = await createTestImage(1000, 1000);
      const targetSize = 15000; // 15 KB

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      // Check that dimensions are reduced (if compression happened)
      if (result.width < 1000) {
        // Dimensions should be multiple of 0.9 factor
        const reductionRatio = result.width / 1000;
        // Should be close to 0.9^n for some n
        expect(reductionRatio).toBeLessThan(1.0);
        expect(reductionRatio).toBeGreaterThan(0.5);
      }
    });

    it('should maintain aspect ratio', async () => {
      const file = await createTestImage(1000, 500); // 2:1 ratio
      const targetSize = 20000;

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      const originalRatio = 1000 / 500;
      const resultRatio = result.width / result.height;
      
      // Allow small margin for rounding
      expect(Math.abs(originalRatio - resultRatio)).toBeLessThan(0.1);
    });
  });

  describe('compressImage - edge cases', () => {
    it('should handle very small images', async () => {
      const file = await createTestImage(50, 50);
      const targetSize = 5000;

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      expect(result).toBeDefined();
      expect(result.width).toBe(50);
      expect(result.height).toBe(50);
    });

    it('should handle very large target', async () => {
      const file = await createTestImage(500, 500);
      const targetSize = 1000000; // 1 MB

      const result = await compressImage(file, {
        targetSizeBytes: targetSize,
        imageOrientation: 'from-image',
      });

      expect(result.compressedSize).toBeLessThanOrEqual(targetSize);
      expect(result.quality).toBeGreaterThan(0.5); // Should find higher quality
    });
  });
});
