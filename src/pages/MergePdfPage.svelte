<script lang="ts">
  import { link } from 'svelte-spa-router';
  import FileInput from '../lib/components/FileInput.svelte';
  import PdfListManager from '../lib/components/PdfListManager.svelte';
  import PdfResultPreview from '../lib/components/PdfResultPreview.svelte';
  import { mergePdfs, type MergeResult } from '../lib/utils/pdfMerger';

  let files: File[] = [];
  let isProcessing = false;
  let result: MergeResult | null = null;
  let pdfName = '';
  let error = '';

  async function handleFilesSelected(selectedFiles: File[]) {
    files = [...files, ...selectedFiles];
    error = '';
  }

  function handleFilesUpdate(event: CustomEvent<File[]>) {
    files = event.detail;
  }

  function handleFileError(message: string) {
    error = message;
  }

  async function mergeFiles() {
    if (files.length < 2) {
      error = 'Pilih minimal 2 file PDF untuk digabungkan';
      return;
    }
    
    isProcessing = true;
    error = '';
    result = null;
    
    try {
      const mergeResult = await mergePdfs(files, (current, total, message) => {
        console.log(`Progress: ${current}/${total} - ${message}`);
      });
      
      result = mergeResult;
      
      // Set default name jika belum diisi
      if (!pdfName.trim()) {
        pdfName = `gabungan-${Date.now()}`;
      }
      
      console.log('PDF merged:', {
        pageCount: mergeResult.pageCount,
        fileSize: mergeResult.fileSize,
        blob: mergeResult.blob
      });
    } catch (err) {
      error = err instanceof Error ? err.message : 'Gagal menggabungkan PDF';
      console.error('Error merging PDF:', err);
    } finally {
      isProcessing = false;
    }
  }

  function reset() {
    files = [];
    result = null;
    pdfName = '';
    error = '';
  }
</script>

<div>
  <!-- Header Section -->
  <div>
    <div class="max-w-5xl mx-auto px-6 py-6">
      <a 
        href="/"
        use:link
        class="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200 mb-4"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
        </svg>
        Kembali
      </a>
      <div>
        <h1 class="text-2xl font-semibold tracking-tight text-foreground mb-1.5">
          Gabung PDF
        </h1>
        <p class="text-sm text-muted-foreground mb-2">
          Satukan beberapa file PDF menjadi satu dokumen
        </p>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="max-w-5xl mx-auto px-6 py-6">
    <div class="max-w-2xl space-y-2">
      <!-- File Input (hanya tampil jika belum ada file) -->
      {#if files.length === 0 && !result}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Pilih File PDF (Multiple)
          </label>
          <FileInput
            accept="application/pdf"
            multiple={true}
            fileType="pdf"
            onFileSelected={() => {}}
            onFilesSelected={handleFilesSelected}
            onError={handleFileError}
          />
        </div>
      {/if}

      <!-- PDF Name Input -->
      {#if files.length >= 2 && !result}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Nama File PDF Hasil
          </label>
          <input
            type="text"
            bind:value={pdfName}
            placeholder="dokumen-gabungan"
            class="w-full h-9 px-3 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
          <p class="text-xs text-muted-foreground mt-1">
            Nama file tanpa ekstensi .pdf
          </p>
        </div>
      {/if}

      <!-- PDF List -->
      {#if files.length > 0 && !result}
        <PdfListManager bind:files on:update={handleFilesUpdate} />
      {/if}

      <!-- Error -->
      {#if error}
        <div class="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p class="text-sm text-destructive">{error}</p>
        </div>
      {/if}

      <!-- Merge Button -->
      {#if files.length >= 2 && !result}
        <button
          on:click={mergeFiles}
          disabled={isProcessing}
          class="w-full h-9 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? 'Menggabungkan...' : `Gabung ${files.length} file PDF`}
        </button>
      {/if}

      <!-- Result -->
      {#if result}
        <PdfResultPreview 
          pdfBlob={result.blob} 
          sourceCount={files.length}
          fileName={pdfName || `gabungan-${Date.now()}`}
          mode="pdfs"
        />
        
        <button
          on:click={reset}
          class="w-full h-9 px-4 border border-border rounded-lg hover:bg-accent transition-colors text-sm font-medium"
        >
          Gabung PDF Baru
        </button>
      {/if}
    </div>
  </div>
</div>
