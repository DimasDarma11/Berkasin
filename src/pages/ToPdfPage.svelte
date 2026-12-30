<script lang="ts">
  import { link } from 'svelte-spa-router';
  import FileInput from '../lib/components/FileInput.svelte';
  import ImageListManager from '../lib/components/ImageListManager.svelte';
  import PageSizeSelector from '../lib/components/PageSizeSelector.svelte';
  import PdfResultPreview from '../lib/components/PdfResultPreview.svelte';
  import { imagesToPdf, type PdfResult, type ImageToPdfOptions } from '../lib/utils/pdfCreator';

  let images: File[] = [];
  let isProcessing = false;
  let result: PdfResult | null = null;
  let pdfName = '';
  let pageSize: 'A4' | 'Letter' | 'fit' = 'A4';
  let error = '';

  async function handleFilesSelected(files: File[]) {
    images = [...images, ...files];
    error = '';
  }

  function handleImagesUpdate(event: CustomEvent<File[]>) {
    images = event.detail;
  }

  async function createPdf() {
    if (images.length === 0) return;
    
    isProcessing = true;
    error = '';
    result = null;
    
    try {
      const options: ImageToPdfOptions = {
        pageSize,
        orientation: 'auto',
        margin: 20,
        quality: 0.85
      };
      
      const pdfResult = await imagesToPdf(images, options, (current, total, message) => {
        console.log(`Progress: ${current}/${total} - ${message}`);
      });
      
      result = pdfResult;
      
      // Set default name jika belum diisi
      if (!pdfName.trim()) {
        pdfName = `dokumen-${Date.now()}`;
      }
      
      console.log('PDF created:', {
        pageCount: pdfResult.pageCount,
        fileSize: pdfResult.fileSize,
        blob: pdfResult.blob
      });
    } catch (err) {
      error = err instanceof Error ? err.message : 'Gagal membuat PDF';
      console.error('Error creating PDF:', err);
    } finally {
      isProcessing = false;
    }
  }

  function reset() {
    images = [];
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
          Foto ke PDF
        </h1>
        <p class="text-sm text-muted-foreground mb-2">
          Gabungkan beberapa foto menjadi satu file PDF
        </p>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="max-w-5xl mx-auto px-6 py-6">
    <div class="max-w-2xl space-y-2">
      <!-- File Input (hanya tampil jika belum ada foto) -->
      {#if images.length === 0 && !result}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Pilih Foto (Multiple)
          </label>
          <FileInput
            accept="image/*"
            multiple={true}
            onFileSelected={() => {}}
            onFilesSelected={handleFilesSelected}
          />
        </div>
      {/if}

      <!-- PDF Name Input -->
      {#if images.length > 0 && !result}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Nama File PDF
          </label>
          <input
            type="text"
            bind:value={pdfName}
            placeholder="dokumen-saya"
            class="w-full h-9 px-3 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
          <p class="text-xs text-muted-foreground mt-1">
            Nama file tanpa ekstensi .pdf
          </p>
        </div>
      {/if}

      <!-- Page Size Selector -->
      {#if images.length > 0 && !result}
        <PageSizeSelector 
          bind:pageSize 
          onChange={(size) => pageSize = size}
        />
      {/if}

      <!-- Image List -->
      {#if images.length > 0 && !result}
        <ImageListManager bind:images on:update={handleImagesUpdate} />
      {/if}

      <!-- Error -->
      {#if error}
        <div class="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p class="text-sm text-destructive">{error}</p>
        </div>
      {/if}

      <!-- Create PDF Button -->
      {#if images.length > 0 && !result}
        <button
          on:click={createPdf}
          disabled={isProcessing}
          class="w-full h-9 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? 'Membuat PDF...' : `Buat PDF dari ${images.length} gambar`}
        </button>
      {/if}

      <!-- Result -->
      {#if result}
        <PdfResultPreview 
          pdfBlob={result.blob} 
          sourceCount={images.length}
          fileName={pdfName || `dokumen-${Date.now()}`}
          mode="images"
        />
        
        <button
          on:click={reset}
          class="w-full h-9 px-4 border border-border rounded-lg hover:bg-accent transition-colors text-sm font-medium"
        >
          Buat PDF Baru
        </button>
      {/if}
    </div>
  </div>
</div>
