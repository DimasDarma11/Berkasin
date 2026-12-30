import { describe, it, expect, beforeEach } from 'vitest';
import {
  saveLastTarget,
  getLastTarget,
  clearAllStorage,
  isStorageAvailable,
} from './storage';

describe('storage', () => {
  beforeEach(() => {
    // Clear storage before each test
    clearAllStorage();
  });

  describe('isStorageAvailable', () => {
    it('should return true when localStorage is available', () => {
      expect(isStorageAvailable()).toBe(true);
    });
  });

  describe('saveLastTarget and getLastTarget', () => {
    it('should save and retrieve target size', () => {
      saveLastTarget(200);
      expect(getLastTarget()).toBe(200);
    });

    it('should return null when no target saved', () => {
      expect(getLastTarget()).toBe(null);
    });

    it('should overwrite previous target', () => {
      saveLastTarget(100);
      saveLastTarget(500);
      expect(getLastTarget()).toBe(500);
    });

    it('should handle large numbers', () => {
      saveLastTarget(10000);
      expect(getLastTarget()).toBe(10000);
    });

    it('should return null for invalid stored data', () => {
      localStorage.setItem('berkasin_last_target', 'invalid');
      expect(getLastTarget()).toBe(null);
    });

    it('should return null for negative numbers', () => {
      localStorage.setItem('berkasin_last_target', '-100');
      expect(getLastTarget()).toBe(null);
    });

    it('should return null for zero', () => {
      localStorage.setItem('berkasin_last_target', '0');
      expect(getLastTarget()).toBe(null);
    });
  });

  describe('clearAllStorage', () => {
    it('should clear all Berkasin data', () => {
      saveLastTarget(200);
      clearAllStorage();
      expect(getLastTarget()).toBe(null);
    });

    it('should not affect other localStorage keys', () => {
      localStorage.setItem('other_app_key', 'value');
      saveLastTarget(200);
      clearAllStorage();
      
      expect(getLastTarget()).toBe(null);
      expect(localStorage.getItem('other_app_key')).toBe('value');
      
      // Cleanup
      localStorage.removeItem('other_app_key');
    });
  });
});
