/**
 * PDF Creator
 * Convert multiple images to single PDF
 */

import { PDFDocument } from 'pdf-lib';

export interface ImageToPdfOptions {
  pageSize?: 'A4' | 'Letter' | 'fit';
  orientation?: 'portrait' | 'landscape' | 'auto';
  margin?: number;
  quality?: number;
}

export interface PdfResult {
  blob: Blob;
  pageCount: number;
  fileSize: number;
}

export interface ImageFile {
  file: File;
  id: string;
  preview?: string;
}

/**
 * Load image sebagai Image element
 */
async function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Failed to load ${file.name}`));
    };

    img.src = url;
  });
}

/**
 * Convert image ke PNG/JPG bytes untuk embedding di PDF
 */
async function imageToBytes(file: File): Promise<{ bytes: Uint8Array; type: 'png' | 'jpeg' }> {
  // Jika sudah PNG atau JPEG, gunakan langsung
  if (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/jpg') {
    const arrayBuffer = await file.arrayBuffer();
    const type = file.type === 'image/png' ? 'png' : 'jpeg';
    return { bytes: new Uint8Array(arrayBuffer), type };
  }
  
  // Convert format lain via canvas
  const img = await loadImage(file);
  
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');
  
  ctx.drawImage(img, 0, 0);
  
  // Convert ke JPEG untuk kompatibilitas lebih baik
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to convert canvas to blob'));
    }, 'image/jpeg', 0.95);
  });
  
  const arrayBuffer = await blob.arrayBuffer();
  return { bytes: new Uint8Array(arrayBuffer), type: 'jpeg' };
}

/**
 * Get page dimensions berdasarkan page size
 */
function getPageDimensions(pageSize: 'A4' | 'Letter' | 'fit', imgWidth: number, imgHeight: number, orientation: 'portrait' | 'landscape' | 'auto'): { width: number; height: number } {
  // Page sizes in points (1 point = 1/72 inch)
  const sizes = {
    A4: { width: 595, height: 842 },      // 210 x 297 mm
    Letter: { width: 612, height: 792 },  // 8.5 x 11 inch
  };

  if (pageSize === 'fit') {
    // Fit to image size
    return { width: imgWidth, height: imgHeight };
  }

  let dims = sizes[pageSize];
  
  // Auto orientation: pilih berdasarkan aspect ratio gambar
  if (orientation === 'auto') {
    orientation = imgWidth > imgHeight ? 'landscape' : 'portrait';
  }
  
  // Swap untuk landscape
  if (orientation === 'landscape') {
    dims = { width: dims.height, height: dims.width };
  }
  
  return dims;
}

/**
 * Calculate scaled dimensions agar fit di dalam page dengan margin
 */
function calculateScaledDimensions(
  imgWidth: number,
  imgHeight: number,
  pageWidth: number,
  pageHeight: number,
  margin: number
): { width: number; height: number; x: number; y: number } {
  const availableWidth = pageWidth - (margin * 2);
  const availableHeight = pageHeight - (margin * 2);
  
  const scaleX = availableWidth / imgWidth;
  const scaleY = availableHeight / imgHeight;
  const scale = Math.min(scaleX, scaleY);
  
  const scaledWidth = imgWidth * scale;
  const scaledHeight = imgHeight * scale;
  
  // Center image
  const x = (pageWidth - scaledWidth) / 2;
  const y = (pageHeight - scaledHeight) / 2;
  
  return { width: scaledWidth, height: scaledHeight, x, y };
}

/**
 * Convert multiple images to single PDF
 */
export async function imagesToPdf(
  files: File[],
  options: ImageToPdfOptions = {},
  onProgress?: (current: number, total: number, message: string) => void
): Promise<PdfResult> {
  const {
    pageSize = 'A4',
    orientation = 'auto',
    margin = 20,
    quality = 0.92
  } = options;

  onProgress?.(0, files.length, 'Membuat PDF...');

  // Create PDF document
  const pdfDoc = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    onProgress?.(i + 1, files.length, `Memproses ${file.name}...`);

    try {
      // Load image untuk dapat dimensi
      const img = await loadImage(file);
      const imgWidth = img.width;
      const imgHeight = img.height;

      // Get page dimensions
      const pageDims = getPageDimensions(pageSize, imgWidth, imgHeight, orientation);
      
      // Add page
      const page = pdfDoc.addPage([pageDims.width, pageDims.height]);

      // Convert dan embed image
      const { bytes: imageBytes, type: imageType } = await imageToBytes(file);
      
      let pdfImage;
      if (imageType === 'png') {
        pdfImage = await pdfDoc.embedPng(imageBytes);
      } else {
        pdfImage = await pdfDoc.embedJpg(imageBytes);
      }

      // Calculate scaled dimensions
      const scaled = calculateScaledDimensions(
        imgWidth,
        imgHeight,
        pageDims.width,
        pageDims.height,
        margin
      );

      // Draw image on page
      page.drawImage(pdfImage, {
        x: scaled.x,
        y: scaled.y,
        width: scaled.width,
        height: scaled.height,
      });

      console.log(`✓ Processed ${file.name} (${imgWidth}x${imgHeight} → ${scaled.width.toFixed(0)}x${scaled.height.toFixed(0)})`);

    } catch (error) {
      console.error(`✗ Failed to process ${file.name}:`, error);
      // Tambahkan halaman kosong dengan error note agar user tahu ada yang gagal
      const errorPage = pdfDoc.addPage();
      // Skip this image but continue with others
    }
  }

  onProgress?.(files.length, files.length, 'Menyimpan PDF...');

  // Save PDF
  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });

  return {
    blob,
    pageCount: pdfDoc.getPageCount(),
    fileSize: blob.size
  };
}
