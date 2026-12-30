<script lang="ts">
  import type { ResizeResult } from '../utils/imageResizer';

  export let result: ResizeResult | null = null;
  export let isLoading: boolean = false;

  let previewUrl: string = '';

  $: if (result?.blob) {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    previewUrl = URL.createObjectURL(result.blob);
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1000) return `${bytes} B`;
    if (bytes < 1000000) return `${(bytes / 1000).toFixed(1)} KB`;
    return `${(bytes / 1000000).toFixed(2)} MB`;
  }

  function handleDownload() {
    if (!result || !previewUrl) return;

    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `resized-${result.newWidth}x${result.newHeight}-${Date.now()}.${result.format === 'jpeg' ? 'jpg' : result.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
</script>

{#if isLoading}
  <div class="border border-border rounded-lg p-12 text-center animate-in fade-in duration-200">
    <div class="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
    <p class="text-sm text-muted-foreground">Memproses...</p>
  </div>
{:else if result}
  <div class="border border-border rounded-lg overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
    <!-- Image preview -->
    <div class="bg-muted/30 p-6 flex items-center justify-center min-h-[240px]">
      <img
        src={previewUrl}
        alt="Preview hasil resize"
        class="max-w-full max-h-[400px] object-contain border border-border"
      />
    </div>

    <!-- Info section -->
    <div class="p-6 space-y-4">
      <!-- Dimension comparison -->
      <div class="grid grid-cols-2 gap-3">
        <div class="p-3 bg-muted/50 border border-border rounded-lg">
          <p class="text-xs text-muted-foreground mb-1">Ukuran Asli</p>
          <p class="text-base font-semibold text-foreground">
            {result.originalWidth} × {result.originalHeight}
          </p>
          <p class="text-xs text-muted-foreground mt-1">{formatFileSize(result.originalSize)}</p>
        </div>
        <div class="p-3 bg-muted/50 border border-border rounded-lg">
          <p class="text-xs text-muted-foreground mb-1">Ukuran Baru</p>
          <p class="text-base font-semibold text-primary">
            {result.newWidth} × {result.newHeight}
          </p>
          <p class="text-xs text-muted-foreground mt-1">{formatFileSize(result.newSize)}</p>
        </div>
      </div>

      <!-- Scale info -->
      {#if result.originalWidth !== result.newWidth || result.originalHeight !== result.newHeight}
        {@const scaleX = ((result.newWidth / result.originalWidth) * 100).toFixed(0)}
        {@const scaleY = ((result.newHeight / result.originalHeight) * 100).toFixed(0)}
        <div class="p-3 bg-primary/5 border border-primary/20 rounded-lg">
          <div class="flex items-center justify-between text-sm">
            <span class="text-foreground">
              Skala: <span class="font-semibold">{scaleX}% × {scaleY}%</span>
            </span>
            {#if result.newSize < result.originalSize}
              <span class="text-green-600 dark:text-green-400 font-medium text-xs">
                Hemat {formatFileSize(result.originalSize - result.newSize)}
              </span>
            {:else if result.newSize > result.originalSize}
              <span class="text-yellow-600 dark:text-yellow-400 font-medium text-xs">
                +{formatFileSize(result.newSize - result.originalSize)}
              </span>
            {/if}
          </div>
        </div>
      {/if}

      <!-- Download button -->
      <button
        type="button"
        on:click={handleDownload}
        class="w-full h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Unduh Hasil
      </button>
    </div>
  </div>
{/if}
