<script lang="ts">
  export let originalFile: File;
  export let resultBlob: Blob;
  export let originalSize: number;
  export let resultSize: number;

  let originalUrl = '';
  let resultUrl = '';
  let showComparison = true;

  $: {
    if (originalFile) {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      originalUrl = URL.createObjectURL(originalFile);
    }
    if (resultBlob) {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      resultUrl = URL.createObjectURL(resultBlob);
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function downloadResult() {
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `${originalFile.name.replace(/\.[^/.]+$/, '')}-nobg.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
</script>

<div class="space-y-2">
  <!-- Toggle Comparison -->
  <div class="flex items-center justify-between">
    <span class="text-sm font-medium text-foreground">Preview</span>
    <button
      type="button"
      on:click={() => showComparison = !showComparison}
      class="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
    >
      {showComparison ? 'Lihat Hasil Saja' : 'Bandingkan'}
    </button>
  </div>

  <!-- Preview Images -->
  {#if showComparison}
    <div class="grid grid-cols-2 gap-2">
      <!-- Original -->
      <div class="space-y-1">
        <div class="text-xs font-medium text-muted-foreground">Asli</div>
        <div class="aspect-square border border-border rounded-lg overflow-hidden bg-muted">
          <img src={originalUrl} alt="Original" class="w-full h-full object-contain" />
        </div>
        <div class="text-xs text-muted-foreground">{formatFileSize(originalSize)}</div>
      </div>

      <!-- Result -->
      <div class="space-y-1">
        <div class="text-xs font-medium text-muted-foreground">Hasil</div>
        <div class="aspect-square border border-border rounded-lg overflow-hidden" style="background-image: repeating-linear-gradient(45deg, #f9fafb 0, #f9fafb 10px, #f3f4f6 10px, #f3f4f6 20px);">
          <img src={resultUrl} alt="Result" class="w-full h-full object-contain" />
        </div>
        <div class="text-xs text-muted-foreground">{formatFileSize(resultSize)}</div>
      </div>
    </div>
  {:else}
    <div class="aspect-video border border-border rounded-lg overflow-hidden" style="background-image: repeating-linear-gradient(45deg, #f9fafb 0, #f9fafb 10px, #f3f4f6 10px, #f3f4f6 20px);">
      <img src={resultUrl} alt="Result" class="w-full h-full object-contain" />
    </div>
    <div class="text-xs text-muted-foreground text-center">
      {formatFileSize(resultSize)}
    </div>
  {/if}

  <!-- Download Button -->
  <button
    on:click={downloadResult}
    class="w-full h-9 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
  >
    Unduh Hasil
  </button>
</div>
