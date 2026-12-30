<script lang="ts">
  import type { ConversionResult } from '../utils/formatConverter';
  import { getFormatLabel, getFileExtension } from '../utils/formatConverter';

  export let result: ConversionResult | null = null;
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

  function calculateDifference(original: number, converted: number): {
    percent: number;
    label: string;
    isSmaller: boolean;
  } {
    const diff = original - converted;
    const percent = Math.abs(Math.round((diff / original) * 100));
    const isSmaller = diff > 0;
    
    return {
      percent,
      label: isSmaller ? 'Lebih kecil' : 'Lebih besar',
      isSmaller
    };
  }

  function handleDownload() {
    if (!result || !previewUrl) return;

    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `converted-${Date.now()}.${getFileExtension(result.targetFormat)}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
</script>

{#if isLoading}
  <div class="border border-border rounded-lg p-12 text-center animate-in fade-in duration-200">
    <div class="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
    <p class="text-sm text-muted-foreground">Mengkonversi format...</p>
  </div>
{:else if result}
  <div class="border border-border rounded-lg overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
    <!-- Image preview -->
    <div class="bg-muted/30 p-6 flex items-center justify-center min-h-[240px]">
      <img
        src={previewUrl}
        alt="Preview hasil konversi"
        class="max-w-full max-h-[400px] object-contain"
      />
    </div>

    <!-- Info section -->
    <div class="p-6 space-y-4">
      <!-- Format conversion info -->
      <div class="flex items-center justify-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
        <span class="text-sm font-semibold text-foreground">
          {getFormatLabel(result.originalFormat)}
        </span>
        <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
        </svg>
        <span class="text-sm font-semibold text-primary">
          {getFormatLabel(result.targetFormat)}
        </span>
      </div>

      <!-- Size comparison -->
      <div class="grid grid-cols-2 gap-3">
        <div class="p-3 bg-muted/50 border border-border rounded-lg">
          <p class="text-xs text-muted-foreground mb-1">Ukuran Asli</p>
          <p class="text-lg font-semibold text-foreground">
            {formatFileSize(result.originalSize)}
          </p>
        </div>
        <div class="p-3 bg-muted/50 border border-border rounded-lg">
          <p class="text-xs text-muted-foreground mb-1">Hasil Konversi</p>
          <p class="text-lg font-semibold text-foreground">
            {formatFileSize(result.convertedSize)}
          </p>
        </div>
      </div>

      <!-- Size difference -->
      {#if result.originalSize !== result.convertedSize}
        {@const diff = calculateDifference(result.originalSize, result.convertedSize)}
        <div class="p-3 rounded-lg {diff.isSmaller ? 'bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/50' : 'bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900/50'}">
          <div class="flex items-center justify-between text-sm">
            <span class="{diff.isSmaller ? 'text-green-900 dark:text-green-100' : 'text-yellow-900 dark:text-yellow-100'}">
              {diff.label} <span class="font-semibold">{diff.percent}%</span>
            </span>
            <span class="{diff.isSmaller ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'} font-medium">
              {diff.isSmaller ? '-' : '+'}{formatFileSize(Math.abs(result.originalSize - result.convertedSize))}
            </span>
          </div>
        </div>
      {/if}

      <!-- Technical details -->
      <div class="flex items-center justify-between text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg">
        <span>Dimensi: <span class="text-foreground font-medium">{result.width} × {result.height}</span></span>
        <span>Format: <span class="text-foreground font-medium">{result.mimeType}</span></span>
      </div>

      <!-- Download button -->
      <button
        type="button"
        on:click={handleDownload}
        class="w-full h-10 px-4 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Unduh Hasil ({getFormatLabel(result.targetFormat)})
      </button>
    </div>
  </div>
{/if}
