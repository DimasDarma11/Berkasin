<script lang="ts">
  import { link } from 'svelte-spa-router';
  import FileInput from '../lib/components/FileInput.svelte';
  import PresetSelector from '../lib/components/PresetSelector.svelte';
  import DimensionInput from '../lib/components/DimensionInput.svelte';
  import ResizeResultPreview from '../lib/components/ResizeResultPreview.svelte';
  import { resizeImage, type ResizePreset, type ResizeResult } from '../lib/utils/imageResizer';

  // State
  let selectedFile: File | null = null;
  let originalWidth: number = 0;
  let originalHeight: number = 0;
  let targetWidth: number = 0;
  let targetHeight: number = 0;
  let maintainAspectRatio: boolean = true;
  let selectedPreset: ResizePreset | null = null;
  let result: ResizeResult | null = null;
  let isResizing: boolean = false;
  let error: string | null = null;
  let progressMessage: string | null = null;

  // Handlers
  async function handleFileSelected(file: File) {
    selectedFile = file;
    result = null;
    error = null;

    // Load image untuk dapat dimensi asli
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      originalWidth = img.width;
      originalHeight = img.height;
      targetWidth = img.width;
      targetHeight = img.height;
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      error = 'Gagal memuat gambar';
    };
    
    img.src = url;
  }

  function handleFileError(message: string) {
    error = message;
    selectedFile = null;
    result = null;
  }

  function handlePresetChange(preset: ResizePreset) {
    if (preset.id === 'custom') {
      // Custom: biarkan user input manual
      return;
    }
    
    targetWidth = preset.width;
    targetHeight = preset.height;
    maintainAspectRatio = false; // Preset biasanya exact size
  }

  function handleDimensionsChange(w: number, h: number) {
    targetWidth = w;
    targetHeight = h;
  }

  async function handleResize() {
    if (!selectedFile) return;

    error = null;
    result = null;
    isResizing = true;
    progressMessage = null;

    try {
      const resizeResult = await resizeImage(
        selectedFile,
        {
          width: targetWidth,
          height: targetHeight,
          maintainAspectRatio,
          quality: 0.92
        },
        (message) => {
          progressMessage = message;
        }
      );

      result = resizeResult;
      progressMessage = null;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengubah ukuran';
      console.error('Resize error:', err);
    } finally {
      isResizing = false;
    }
  }

  $: canResize = selectedFile !== null && !isResizing && targetWidth > 0 && targetHeight > 0;
  $: dimensionsChanged = selectedFile && (targetWidth !== originalWidth || targetHeight !== originalHeight);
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
        Ubah Ukuran
      </h1>
      <p class="text-sm text-muted-foreground mb-2">
        Sesuaikan dimensi foto sesuai kebutuhan
      </p>
    </div>

    <div class="space-y-2">
      <!-- File Input -->
      <div>
        <label class="block text-sm font-semibold text-foreground mb-2">
          Pilih Foto
        </label>
        <FileInput 
          onFileSelected={handleFileSelected} 
          onError={handleFileError}
          accept="image/jpeg,image/png,image/webp,image/gif,image/bmp"
        />
      </div>

      {#if selectedFile && originalWidth > 0}
        <!-- Preset Selector -->
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Pilih Ukuran
          </label>
          <PresetSelector 
            {selectedPreset}
            onPresetChange={handlePresetChange}
          />
        </div>

        <!-- Dimension Input -->
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Dimensi Kustom
          </label>
          <DimensionInput 
            {originalWidth}
            {originalHeight}
            width={targetWidth}
            height={targetHeight}
            {maintainAspectRatio}
            onDimensionsChange={handleDimensionsChange}
          />
        </div>

        <!-- Resize Button -->
        <button
          type="button"
          disabled={!canResize || !dimensionsChanged}
          on:click={handleResize}
          class="w-full h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {#if isResizing}
            <span class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Memproses...
            </span>
          {:else if !dimensionsChanged}
            Ukuran Sama dengan Asli
          {:else}
            Ubah Ukuran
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
      {#if result || isResizing}
        <div class="pt-4 mt-4">
          <h2 class="text-sm font-semibold text-foreground mb-3">Hasil</h2>
          <ResizeResultPreview 
            {result}
            isLoading={isResizing}
          />
        </div>
      {/if}
    </div>
  </div>
</div>
