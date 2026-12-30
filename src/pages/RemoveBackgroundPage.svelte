<script lang="ts">
  import { link } from 'svelte-spa-router';
  import FileInput from '../lib/components/FileInput.svelte';
  import BackgroundColorSelector from '../lib/components/BackgroundColorSelector.svelte';
  import { removeImageBackground, type RemoveBackgroundResult, type RemovalProgress } from '../lib/utils/backgroundRemover';

  let selectedFile: File | null = null;
  let backgroundColor = 'transparent';
  let isProcessing = false;
  let progress: RemovalProgress = {
    stage: 'preparing',
    message: '',
  };
  let removedBlob: Blob | null = null; // Transparent background result
  let previewUrl: string = '';
  let error = '';

  $: if (removedBlob) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(removedBlob);
  }

  async function handleFileSelected(file: File) {
    selectedFile = file;
    error = '';
    
    // Auto process removal setelah upload
    await processRemoval(file);
  }

  function handleFileError(message: string) {
    error = message;
    selectedFile = null;
  }

  async function processRemoval(file: File) {
    isProcessing = true;
    progress = {
      stage: 'preparing',
      message: 'Mempersiapkan...',
    };
    error = '';
    removedBlob = null;
    
    try {
      // Remove background dengan transparent output
      const result = await removeImageBackground(
        file,
        { backgroundColor: 'transparent', quality: 0.95 },
        (p) => {
          progress = p;
        }
      );
      
      removedBlob = result.blob;
      
      console.log('Background removed:', {
        originalSize: result.originalSize,
        resultSize: result.resultSize,
        dimensions: `${result.width}x${result.height}`
      });
    } catch (err) {
      error = err instanceof Error ? err.message : 'Gagal menghapus background';
      console.error('Error removing background:', err);
    } finally {
      isProcessing = false;
    }
  }

  async function downloadWithBackground() {
    if (!removedBlob) return;
    
    // Jika transparent, langsung download
    if (backgroundColor === 'transparent') {
      const url = URL.createObjectURL(removedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedFile?.name.replace(/\.[^/.]+$/, '') || 'image'}-nobg.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }
    
    // Jika ada warna, tambahkan background color dulu
    const img = new Image();
    img.src = previewUrl;
    await new Promise(resolve => img.onload = resolve);
    
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Fill background color
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw transparent image on top
    ctx.drawImage(img, 0, 0);
    
    // Download
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedFile?.name.replace(/\.[^/.]+$/, '') || 'image'}-nobg.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png', 0.95);
  }

  function reset() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    selectedFile = null;
    previewUrl = '';
    removedBlob = null;
    backgroundColor = 'transparent';
    error = '';
  }
  
  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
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
          Hapus Background
        </h1>
        <p class="text-sm text-muted-foreground mb-2">
          Hapus background foto dengan AI, sempurna untuk foto formal
        </p>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="max-w-5xl mx-auto px-6 py-6">
    <div class="max-w-2xl space-y-2">
      <!-- File Input -->
      {#if !removedBlob && !isProcessing}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Pilih Foto
          </label>
          <FileInput
            accept="image/*"
            onFileSelected={handleFileSelected}
            onError={handleFileError}
          />
        </div>
      {/if}

      <!-- Processing State -->
      {#if isProcessing}
        <div class="text-center py-8">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <svg class="w-8 h-8 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          
          <!-- Stage message -->
          <p class="text-sm font-medium text-foreground mb-1">
            {progress.message}
          </p>
          
          <!-- Stage-specific description -->
          <p class="text-xs text-muted-foreground mb-3">
            {#if progress.stage === 'downloading'}
              Model akan di-cache agar proses berikutnya lebih cepat
            {:else if progress.stage === 'processing'}
              Mohon tunggu, proses AI sedang berjalan...
            {:else if progress.stage === 'preparing'}
              Mengoptimalkan gambar untuk proses yang lebih cepat
            {:else}
              Hampir selesai...
            {/if}
          </p>

          <!-- Mobile-specific notice -->
          <div class="mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-lg max-w-sm mx-auto">
            <p class="text-xs text-amber-900 dark:text-amber-200">
              💡 <strong>Catatan:</strong> Layar mungkin terasa freeze sementara saat proses AI berlangsung. Ini normal dan aman, mohon tunggu hingga selesai.
            </p>
          </div>
        </div>
      {/if}

      <!-- Error -->
      {#if error}
        <div class="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p class="text-sm text-destructive">{error}</p>
        </div>
      {/if}

      <!-- Preview Result dengan Background Color Selector -->
      {#if removedBlob && !isProcessing}
        <div class="space-y-2">
          <!-- Info -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
              </svg>
              <span class="text-sm font-medium text-foreground">Background berhasil dihapus</span>
            </div>
            <button
              type="button"
              on:click={reset}
              class="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Ganti Foto
            </button>
          </div>

          <!-- Preview dengan background color live -->
          <div>
            <label class="block text-sm font-semibold text-foreground mb-2">
              Preview Hasil
            </label>
            <div 
              class="aspect-video border-2 border-border rounded-lg overflow-hidden relative"
              style="background-color: {backgroundColor === 'transparent' ? 'transparent' : backgroundColor}; {backgroundColor === 'transparent' ? 'background-image: repeating-linear-gradient(45deg, #f9fafb 0, #f9fafb 10px, #f3f4f6 10px, #f3f4f6 20px);' : ''}"
            >
              <img 
                src={previewUrl} 
                alt="Result" 
                class="w-full h-full object-contain"
              />
            </div>
            <div class="flex items-center justify-between text-xs text-muted-foreground mt-1">
              <span>💡 Ganti warna background di bawah</span>
              {#if removedBlob}
                <span>{formatFileSize(removedBlob.size)}</span>
              {/if}
            </div>
          </div>
          
          <!-- Background Color Selector -->
          <BackgroundColorSelector 
            bind:backgroundColor
            onChange={(color) => backgroundColor = color}
          />

          <!-- Download Button -->
          <button
            on:click={downloadWithBackground}
            class="w-full h-9 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            Unduh Hasil
          </button>
        </div>
      {/if}
    </div>
  </div>
</div>
