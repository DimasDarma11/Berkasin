<script lang="ts">
  import { link } from 'svelte-spa-router';
  import FileInput from '../lib/components/FileInput.svelte';
  import ImageListManager from '../lib/components/ImageListManager.svelte';
  import FormatSelector from '../lib/components/FormatSelector.svelte';
  import QualitySlider from '../lib/components/QualitySlider.svelte';
  import BatchConvertResultPreview from '../lib/components/BatchConvertResultPreview.svelte';
  import { batchConvertImages, detectFormat, type ImageFormat, type ConversionResult, type BatchConversionProgress } from '../lib/utils/formatConverter';

  // State
  let selectedFiles: File[] = [];
  let currentFormat: ImageFormat = 'jpeg';
  let targetFormat: ImageFormat = 'png';
  let quality: number = 0.95;
  let results: ConversionResult[] = [];
  let isConverting: boolean = false;
  let error: string | null = null;
  let progress: BatchConversionProgress | null = null;

  // Handlers
  function handleFilesSelected(files: File[]) {
    selectedFiles = files;
    
    // Detect format dari file pertama
    if (files.length > 0) {
      currentFormat = detectFormat(files[0]) as ImageFormat;
      
      // Auto-select target format (cycle to next format)
      if (currentFormat === 'jpeg') targetFormat = 'png';
      else if (currentFormat === 'png') targetFormat = 'webp';
      else if (currentFormat === 'webp') targetFormat = 'gif';
      else targetFormat = 'jpeg';
    }
    
    results = [];
    error = null;
  }

  function handleFileError(message: string) {
    error = message;
    selectedFiles = [];
    results = [];
  }

  function handleImagesUpdate(event: CustomEvent<File[]>) {
    selectedFiles = event.detail;
    
    // Update format detection
    if (selectedFiles.length > 0) {
      currentFormat = detectFormat(selectedFiles[0]) as ImageFormat;
    }
  }

  function handleFormatChange(format: ImageFormat) {
    targetFormat = format;
  }

  function handleQualityChange(newQuality: number) {
    quality = newQuality;
  }

  async function handleConvert() {
    if (selectedFiles.length === 0) return;

    error = null;
    results = [];
    isConverting = true;
    progress = null;

    try {
      const convertedResults = await batchConvertImages(
        selectedFiles,
        targetFormat,
        quality,
        (p) => {
          progress = p;
        }
      );

      results = convertedResults;
      progress = null;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengkonversi format';
      console.error('Conversion error:', err);
    } finally {
      isConverting = false;
    }
  }

  $: canConvert = selectedFiles.length > 0 && !isConverting && targetFormat !== currentFormat;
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
          Konversi Format
        </h1>
        <p class="text-sm text-muted-foreground mb-2">
          Ubah format gambar: JPG, PNG, atau WebP
        </p>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="max-w-5xl mx-auto px-6 py-6">
    <div class="max-w-2xl space-y-2">
      <!-- File Input (hanya tampil jika belum ada foto) -->
      {#if selectedFiles.length === 0 && results.length === 0}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Pilih Foto (Multiple)
          </label>
          <FileInput
            multiple={true}
            onFilesSelected={handleFilesSelected}
            onError={handleFileError} 
          />
        </div>
      {/if}

      <!-- Image List Manager (tampil jika ada foto) -->
      {#if selectedFiles.length > 0 && results.length === 0}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Foto yang Dipilih
          </label>
          <ImageListManager 
            images={selectedFiles}
            on:update={handleImagesUpdate}
          />
        </div>
      {/if}

      <!-- Format Selector -->
      {#if selectedFiles.length > 0}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Format Tujuan
          </label>
          <FormatSelector 
            {currentFormat}
            {targetFormat}
            onFormatChange={handleFormatChange}
          />
        </div>

        <!-- Quality Slider (only for JPEG & WebP) -->
        <div>
          <QualitySlider 
            format={targetFormat}
            {quality}
            onQualityChange={handleQualityChange}
          />
        </div>

        <!-- Convert Button -->
        <button
          type="button"
          disabled={!canConvert}
          on:click={handleConvert}
          class="w-full h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {#if isConverting}
            <span class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Memproses...
            </span>
          {:else if targetFormat === currentFormat}
            Format sudah sama
          {:else}
            Konversi Format
          {/if}
        </button>
      {/if}

      <!-- Progress Message -->
      {#if progress}
        <div class="p-4 bg-muted border border-border rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <p class="text-sm font-medium text-foreground">
              Memproses {progress.current} dari {progress.total}
            </p>
            <p class="text-xs text-muted-foreground">
              {Math.round((progress.current / progress.total) * 100)}%
            </p>
          </div>
          <div class="h-2 bg-muted-foreground/20 rounded-full overflow-hidden">
            <div 
              class="h-full bg-primary transition-all duration-300"
              style="width: {(progress.current / progress.total) * 100}%"
            ></div>
          </div>
          <p class="text-xs text-muted-foreground mt-2 truncate">{progress.fileName}</p>
        </div>
      {/if}

      <!-- Error Message -->
      {#if error}
        <div class="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-lg">
          <div class="flex items-start gap-2">
            <svg class="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
            <p class="text-sm text-red-900 dark:text-red-200">
              <strong>Error:</strong> {error}
            </p>
          </div>
        </div>
      {/if}

      <!-- Result Preview -->
      {#if results.length > 0 || isConverting}
        <div class="pt-4 mt-4">
          <h2 class="text-sm font-semibold text-foreground mb-3">Hasil</h2>
          <BatchConvertResultPreview 
            {results}
            isLoading={isConverting}
          />
        </div>
      {/if}
    </div>
  </div>
</div>
