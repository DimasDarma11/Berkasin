<script lang="ts">
  export let pdfBlob: Blob;
  export let sourceCount: number;
  export let fileName: string = `berkasin-${Date.now()}`;
  export let mode: 'images' | 'pdfs' = 'images'; // 'images' untuk foto ke PDF, 'pdfs' untuk gabung PDF

  function formatFileSize(bytes: number): string {
    if (!bytes || isNaN(bytes)) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function downloadPdf() {
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    
    // Pastikan nama file ada ekstensi .pdf
    const pdfFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    a.download = pdfFileName;
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  
  $: successMessage = mode === 'images' 
    ? `${sourceCount} gambar digabungkan`
    : `${sourceCount} file PDF digabungkan`;
</script>

<div class="space-y-2">
  <div class="p-4 border border-border rounded-lg bg-card">
    <div class="flex items-start justify-between gap-4">
      <div class="flex-1">
        <div class="text-sm font-medium text-foreground mb-1">
          PDF berhasil dibuat
        </div>
        <div class="text-xs text-muted-foreground space-y-0.5">
          <div>{successMessage}</div>
          <div>Ukuran file: {formatFileSize(pdfBlob.size)}</div>
        </div>
      </div>
      
      <div class="flex-shrink-0">
        <svg class="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
    </div>
  </div>

  <button
    on:click={downloadPdf}
    class="w-full h-9 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
  >
    Unduh PDF
  </button>
</div>
