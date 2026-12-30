import { describe, it, expect } from 'vitest';
import {
  isValidImageFormat,
  isHEICFile,
  getErrorMessage,
  getHEICErrorMessage,
} from './fileValidator';

describe('fileValidator', () => {
  describe('isValidImageFormat', () => {
    it('should accept image/jpeg', () => {
      const file = new File([''], 'test.jpg', { type: 'image/jpeg' });
      expect(isValidImageFormat(file)).toBe(true);
    });

    it('should accept image/png', () => {
      const file = new File([''], 'test.png', { type: 'image/png' });
      expect(isValidImageFormat(file)).toBe(true);
    });

    it('should accept image/webp', () => {
      const file = new File([''], 'test.webp', { type: 'image/webp' });
      expect(isValidImageFormat(file)).toBe(true);
    });

    it('should reject image/gif', () => {
      const file = new File([''], 'test.gif', { type: 'image/gif' });
      expect(isValidImageFormat(file)).toBe(false);
    });

    it('should reject image/bmp', () => {
      const file = new File([''], 'test.bmp', { type: 'image/bmp' });
      expect(isValidImageFormat(file)).toBe(false);
    });

    it('should reject non-image types', () => {
      const file = new File([''], 'test.pdf', { type: 'application/pdf' });
      expect(isValidImageFormat(file)).toBe(false);
    });
  });

  describe('isHEICFile', () => {
    it('should detect HEIC by MIME type', () => {
      const file = new File([''], 'test.heic', { type: 'image/heic' });
      expect(isHEICFile(file)).toBe(true);
    });

    it('should detect HEIF by MIME type', () => {
      const file = new File([''], 'test.heif', { type: 'image/heif' });
      expect(isHEICFile(file)).toBe(true);
    });

    it('should detect HEIC by filename extension', () => {
      const file = new File([''], 'photo.HEIC', { type: '' });
      expect(isHEICFile(file)).toBe(true);
    });

    it('should detect lowercase heic extension', () => {
      const file = new File([''], 'photo.heic', { type: '' });
      expect(isHEICFile(file)).toBe(true);
    });

    it('should not detect JPG as HEIC', () => {
      const file = new File([''], 'test.jpg', { type: 'image/jpeg' });
      expect(isHEICFile(file)).toBe(false);
    });
  });

  describe('getErrorMessage', () => {
    it('should return Indonesian error for unsupported format', () => {
      const message = getErrorMessage('unsupported_format');
      expect(message).toContain('Format file tidak didukung');
      expect(message).toContain('JPG, PNG');
    });

    it('should return Indonesian error for corrupted file', () => {
      const message = getErrorMessage('corrupted_file');
      expect(message).toContain('tidak bisa dibaca');
      expect(message).toContain('rusak');
    });

    it('should return Indonesian error for target too small', () => {
      const message = getErrorMessage('target_too_small');
      expect(message).toContain('Target terlalu kecil');
    });

    it('should return Indonesian error for browser not supported', () => {
      const message = getErrorMessage('browser_not_supported');
      expect(message).toContain('Browser');
      expect(message).toContain('lambat');
    });

    it('should return Indonesian error for unknown error', () => {
      const message = getErrorMessage('unknown_error');
      expect(message).toContain('kesalahan');
    });
  });

  describe('getHEICErrorMessage', () => {
    it('should return Indonesian message about HEIC', () => {
      const message = getHEICErrorMessage();
      expect(message).toContain('HEIC');
      expect(message).toContain('tidak didukung');
      expect(message).toContain('browser');
    });
  });
});
