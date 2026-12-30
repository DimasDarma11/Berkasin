<script lang="ts">
  import { link } from 'svelte-spa-router';
  import FileInput from '../lib/components/FileInput.svelte';
  import TargetSelector from '../lib/components/TargetSelector.svelte';
  import PreviewResult from '../lib/components/PreviewResult.svelte';
  import { compressImageWithWorker } from '../lib/utils/workerHelper';
  import type { CompressionResult } from '../lib/types';

  // Constants
  const LARGE_FILE_THRESHOLD = 10 * 1024 * 1024; // 10 MB threshold untuk warning

  // State
  let selectedFile: File | null = null;
  let previewUrl: string | null = null;
  let targetSizeKB: number = 200;
  let targetSizeBytes: number = 200000;
  let result: CompressionResult | null = null;
  let isCompressing: boolean = false;
  let error: string | null = null;
  let progressMessage: string | null = null;
  let showLargeFileWarning: boolean = false;

  // Handlers
  function handleFileSelected(file: File) {
    selectedFile = file;
    result = null;
    error = null;
    
    // Show warning for large files
    showLargeFileWarning = file.size > LARGE_FILE_THRESHOLD;

    // Create preview URL
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    previewUrl = URL.createObjectURL(file);
  }

  function handleFileError(message: string) {
    error = message;
    selectedFile = null;
    result = null;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  function handleTargetChange(targetKB: number) {
    targetSizeKB = targetKB;
    targetSizeBytes = targetKB * 1000;
  }

  async function handleCompress() {
    if (!selectedFile) return;

    error = null;
    result = null;
    isCompressing = true;
    progressMessage = 'Memulai kompresi...';

    try {
      const compressedResult = await compressImageWithWorker(
        selectedFile,
        targetSizeBytes,
        (message, percentage) => {
          progressMessage = message;
        }
      );

      result = compressedResult;
      progressMessage = null;
      showLargeFileWarning = false; // Hide warning after success
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengompresi';
      
      // Provide more helpful error messages
      if (errorMessage.includes('memory') || errorMessage.includes('out of memory')) {
        error = 'File terlalu besar untuk diproses di browser ini. Coba gunakan file yang lebih kecil atau gunakan browser dengan RAM yang lebih besar.';
      } else if (errorMessage.includes('timeout')) {
        error = 'Proses kompresi memakan waktu terlalu lama. Coba dengan target ukuran yang lebih besar atau file yang lebih kecil.';
      } else {
        error = errorMessage;
      }
      
      console.error('Compression error:', err);
    } finally {
      isCompressing = false;
      progressMessage = null;
    }
  }

  // Cleanup preview URL on component destroy
  import { onDestroy } from 'svelte';
  onDestroy(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  });

  $: canCompress = selectedFile !== null && !isCompressing;
</script>

<div class="max-w-5xl mx-auto px-6 py-6">
  <div class="max-w-2xl">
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
    <div class="mb-6">
      <h1 class="text-2xl font-semibold tracking-tight text-foreground mb-1.5">
        Kompres Foto
      </h1>
      <p class="text-sm text-muted-foreground mb-2">
        Perkecil ukuran tanpa kehilangan kualitas visual
      </p>
    </div>

    <div class="space-y-2">
      <!-- File Input / Preview -->
      <div>
        <label class="block text-sm font-semibold text-foreground mb-2">
          Pilih Foto
        </label>
        
        {#if !selectedFile || !previewUrl}
          <FileInput 
            onFileSelected={handleFileSelected} 
            onError={handleFileError} 
          />
        {:else}
          <!-- Preview Gambar -->
          <div class="relative rounded-lg overflow-hidden border border-border bg-card">
            <img 
              src={previewUrl} 
              alt="Preview" 
              class="w-full h-auto object-contain max-h-96"
            />
            <button
              type="button"
              on:click={() => {
                selectedFile = null;
                if (previewUrl) {
                  URL.revokeObjectURL(previewUrl);
                  previewUrl = null;
                }
                result = null;
                error = null;
                showLargeFileWarning = false;
              }}
              class="absolute top-2 right-2 w-8 h-8 flex items-center justify-center bg-background/80 backdrop-blur-sm border border-border rounded-lg hover:bg-background transition-colors duration-200"
              title="Ganti foto"
            >
              <svg class="w-4 h-4 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
            <div class="p-3 border-t border-border bg-muted/30">
              <p class="text-sm font-medium text-foreground truncate">{selectedFile.name}</p>
              <p class="text-xs text-muted-foreground mt-0.5">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        {/if}
      </div>

      <!-- Large File Warning -->
      {#if showLargeFileWarning && !isCompressing && !result}
        <div class="flex items-start gap-2.5 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-lg">
          <svg class="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          <p class="text-sm text-amber-900 dark:text-amber-200">
            File berukuran besar ({(selectedFile.size / 1024 / 1024).toFixed(1)} MB). Proses kompresi mungkin memakan waktu lebih lama. Mohon tunggu hingga selesai.
          </p>
        </div>
      {/if}

      <!-- Target Selector -->
      <div>
        <label class="block text-sm font-semibold text-foreground mb-2">
          Target Ukuran
        </label>
        <TargetSelector onTargetChange={handleTargetChange} />
      </div>

      <!-- Compress Button -->
      {#if selectedFile}
        <button
          type="button"
          disabled={!canCompress}
          on:click={handleCompress}
          class="w-full h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {#if isCompressing}
            <span class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Memproses...
            </span>
          {:else}
            Kompres Foto
          {/if}
        </button>
      {/if}

      <!-- Progress Message -->
      {#if progressMessage}
        <div class="p-4 bg-muted border border-border rounded-lg text-center">
          <p class="text-sm text-muted-foreground">{progressMessage}</p>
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
      {#if result || isCompressing}
        <div class="pt-4 mt-4">
          <h2 class="text-sm font-semibold text-foreground mb-3">Hasil</h2>
          <PreviewResult 
            result={result}
            isLoading={isCompressing}
            warningMessage={result?.warning}
          />
        </div>
      {/if}
    </div>
  </div>
</div>
