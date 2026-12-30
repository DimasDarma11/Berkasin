/**
 * PDF Merger
 * Merge multiple PDF files into one
 */

import { PDFDocument } from 'pdf-lib';

export interface MergeResult {
  blob: Blob;
  pageCount: number;
  fileSize: number;
}

export interface PdfFileInfo {
  file: File;
  pageCount?: number;
}

/**
 * Get page count from a PDF file
 */
export async function getPdfPageCount(file: File): Promise<number> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    return pdfDoc.getPageCount();
  } catch (error) {
    console.error(`Failed to read ${file.name}:`, error);
    return 0;
  }
}

/**
 * Merge multiple PDF files into one
 */
export async function mergePdfs(
  files: File[],
  onProgress?: (current: number, total: number, message: string) => void
): Promise<MergeResult> {
  onProgress?.(0, files.length, 'Memulai penggabungan...');

  // Create new PDF document
  const mergedPdf = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    onProgress?.(i + 1, files.length, `Memproses ${file.name}...`);

    try {
      // Load PDF
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      
      // Copy all pages from this PDF
      const pageCount = pdf.getPageCount();
      const pageIndices = Array.from({ length: pageCount }, (_, i) => i);
      const copiedPages = await mergedPdf.copyPages(pdf, pageIndices);
      
      // Add copied pages to merged PDF
      copiedPages.forEach(page => {
        mergedPdf.addPage(page);
      });

      console.log(`✓ Merged ${file.name} (${pageCount} pages)`);

    } catch (error) {
      console.error(`✗ Failed to merge ${file.name}:`, error);
      // Continue with next PDF
    }
  }

  onProgress?.(files.length, files.length, 'Menyimpan PDF...');

  // Save merged PDF
  const pdfBytes = await mergedPdf.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });

  return {
    blob,
    pageCount: mergedPdf.getPageCount(),
    fileSize: blob.size
  };
}
