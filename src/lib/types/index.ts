// Core compression types
export interface CompressionOptions {
  targetSizeBytes: number;
  imageOrientation: 'from-image';
}

export interface CompressionResult {
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  quality: number;
  isOriginal: boolean; // true jika return file asli
  warning?: string; // jika target terlalu kecil
}

// App state
export interface AppState {
  selectedFile: File | null;
  targetSize: number; // dalam KB
  targetSizeBytes: number; // targetSize * 1000
  result: CompressionResult | null;
  isCompressing: boolean;
  error: string | null;
  progressMessage: string | null;
}

// Worker message types
export type WorkerMessageType = 'compress' | 'progress' | 'success' | 'error';

export interface WorkerRequest {
  type: 'compress';
  fileBuffer: ArrayBuffer;
  fileName: string;
  fileType: string;
  targetSizeBytes: number;
}

export interface WorkerProgressMessage {
  type: 'progress';
  message: string;
  percentage?: number;
}

export interface WorkerSuccessMessage {
  type: 'success';
  result: CompressionResult;
}

export interface WorkerErrorMessage {
  type: 'error';
  message: string;
}

export type WorkerResponse = WorkerProgressMessage | WorkerSuccessMessage | WorkerErrorMessage;

// Error types
export type CompressionErrorType = 
  | 'unsupported_format'
  | 'corrupted_file'
  | 'target_too_small'
  | 'browser_not_supported'
  | 'unknown_error';

export interface CompressionError {
  type: CompressionErrorType;
  message: string;
}
