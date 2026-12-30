/**
 * Tauri Desktop Helper
 * Utilities for desktop-specific features (file arguments, context menu, etc)
 */

import { listen } from '@tauri-apps/api/event';
import { push } from 'svelte-spa-router';

export interface FileOpenEvent {
  filePath: string;
  tool: string;
}

/**
 * Check if running in Tauri desktop app
 */
export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI__' in window;
}

/**
 * Listen for file-open events from context menu or CLI
 */
export async function setupFileOpenListener() {
  if (!isTauri()) return;

  await listen<[string, string]>('file-open', (event) => {
    const [filePath, tool] = event.payload;
    console.log('File open request:', { filePath, tool });
    
    // Route to appropriate tool page with file
    handleFileOpen(filePath, tool);
  });
}

/**
 * Handle file open with specific tool
 */
export function handleFileOpen(filePath: string, tool: string) {
  // Map tool names to routes
  const toolRoutes: Record<string, string> = {
    'compress': '/compress',
    'convert': '/convert',
    'resize': '/resize',
    'to-pdf': '/to-pdf',
    'merge-pdf': '/merge-pdf',
    'remove-bg': '/remove-bg',
  };

  const route = toolRoutes[tool];
  if (route) {
    // Store file path in sessionStorage for the tool page to pick up
    sessionStorage.setItem('pendingFile', filePath);
    sessionStorage.setItem('pendingTool', tool);
    
    // Navigate to tool page
    push(route);
  } else {
    console.error('Unknown tool:', tool);
  }
}

/**
 * Get pending file from session storage (called by tool pages)
 */
export function getPendingFile(): { filePath: string; tool: string } | null {
  const filePath = sessionStorage.getItem('pendingFile');
  const tool = sessionStorage.getItem('pendingTool');
  
  if (filePath && tool) {
    // Clear after reading
    sessionStorage.removeItem('pendingFile');
    sessionStorage.removeItem('pendingTool');
    return { filePath, tool };
  }
  
  return null;
}

/**
 * Convert file path to File object (desktop-specific)
 */
export async function filePathToFile(filePath: string): Promise<File | null> {
  if (!isTauri()) return null;
  
  try {
    // Use Tauri's fs plugin to read file
    const { readBinaryFile } = await import('@tauri-apps/plugin-fs');
    const contents = await readBinaryFile(filePath);
    
    // Extract filename from path
    const filename = filePath.split('\\').pop() || filePath.split('/').pop() || 'file';
    
    // Determine MIME type from extension
    const extension = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp',
      'pdf': 'application/pdf',
      'svg': 'image/svg+xml',
    };
    const mimeType = mimeTypes[extension || ''] || 'application/octet-stream';
    
    // Create File object
    const blob = new Blob([contents], { type: mimeType });
    const file = new File([blob], filename, { type: mimeType });
    
    return file;
  } catch (error) {
    console.error('Failed to read file:', error);
    return null;
  }
}
