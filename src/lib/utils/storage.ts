/**
 * LocalStorage wrapper untuk menyimpan preferensi user
 * 
 * PENTING: JANGAN SIMPAN FILE DI SINI!
 * localStorage hanya untuk pengaturan (target ukuran, dll)
 */

const STORAGE_KEY_PREFIX = 'berkasin_';
const LAST_TARGET_KEY = `${STORAGE_KEY_PREFIX}last_target`;

/**
 * Simpan target ukuran terakhir (dalam KB)
 */
export function saveLastTarget(sizeKB: number): void {
  try {
    localStorage.setItem(LAST_TARGET_KEY, sizeKB.toString());
  } catch (error) {
    // QuotaExceededError atau localStorage tidak tersedia
    console.warn('Failed to save to localStorage:', error);
  }
}

/**
 * Load target ukuran terakhir (dalam KB)
 * Returns null jika belum ada atau error
 */
export function getLastTarget(): number | null {
  try {
    const value = localStorage.getItem(LAST_TARGET_KEY);
    if (value === null) return null;
    
    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed <= 0) return null;
    
    return parsed;
  } catch (error) {
    // localStorage tidak tersedia atau error lain
    console.warn('Failed to read from localStorage:', error);
    return null;
  }
}

/**
 * Clear semua data Berkasin dari localStorage
 * Useful untuk reset/debugging
 */
export function clearAllStorage(): void {
  try {
    Object.keys(localStorage)
      .filter(key => key.startsWith(STORAGE_KEY_PREFIX))
      .forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.warn('Failed to clear localStorage:', error);
  }
}

/**
 * Cek apakah localStorage tersedia
 */
export function isStorageAvailable(): boolean {
  try {
    const testKey = `${STORAGE_KEY_PREFIX}test`;
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}
