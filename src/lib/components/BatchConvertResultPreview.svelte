<script lang="ts">
  import type { ConversionResult } from '../utils/formatConverter';
  import { getFormatLabel, getFileExtension } from '../utils/formatConverter';

  export let results: ConversionResult[] = [];
  export let isLoading: boolean = false;

  function formatFileSize(bytes: number): string {
    if (bytes < 1000) return `${bytes} B`;
    if (bytes < 1000000) return `${(bytes / 1000).toFixed(1)} KB`;
    return `${(bytes / 1000000).toFixed(2)} MB`;
  }

  function getTotalSavings(): { original: number; converted: number; saved: number; percent: number } {
    const original = results.reduce((sum, r) => sum + r.originalSize, 0);
    const converted = results.reduce((sum, r) => sum + r.convertedSize, 0);
    const saved = original - converted;
    const percent = original > 0 ? Math.round((saved / original) * 100) : 0;
    
    return { original, converted, saved, percent };
  }

  async function handleDownloadAll() {
    // Download file satu per satu (browser akan handle multiple downloads)
    for (const result of results) {
      const url = URL.createObjectURL(result.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      // Delay agar browser tidak block multiple downloads
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  function handleDownloadSingle(result: ConversionResult) {
    const url = URL.createObjectURL(result.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = result.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  $: savings = results.length > 0 ? getTotalSavings() : { original: 0, converted: 0, saved: 0, percent: 0 };
  
  // Debug
  $: if (results.length > 0) {
    console.log('Results:', results);
    console.log('Savings:', savings);
  }
</script>

{#if isLoading}
  <div class="border border-border rounded-lg p-12 text-center animate-in fade-in duration-200">
    <div class="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
    <p class="text-sm text-muted-foreground">Memproses file...</p>
  </div>
{:else if results.length > 0}
  <div class="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <!-- Summary -->
    <div class="border border-primary/20 bg-primary/5 rounded-lg p-4">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-foreground">
          {results.length} File Berhasil Dikonversi
        </h3>
        <button
          type="button"
          on:click={handleDownloadAll}
          class="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          Unduh Semua
        </button>
      </div>
      
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p class="text-xs text-muted-foreground mb-1">Total Asli</p>
          <p class="font-semibold text-foreground">{savings.original > 0 ? formatFileSize(savings.original) : '0 B'}</p>
        </div>
        <div>
          <p class="text-xs text-muted-foreground mb-1">Total Hasil</p>
          <p class="font-semibold text-foreground">{savings.converted > 0 ? formatFileSize(savings.converted) : '0 B'}</p>
        </div>
      </div>
      
      {#if savings.saved !== 0}
        <div class="mt-3 pt-3 border-t border-primary/10">
          <p class="text-xs text-muted-foreground">
            {savings.saved > 0 ? 'Hemat' : 'Tambah'}: 
            <span class="font-semibold text-foreground">
              {Math.abs(savings.percent)}%
            </span>
            ({formatFileSize(Math.abs(savings.saved))})
          </p>
        </div>
      {/if}
    </div>

    <!-- Files List -->
    <div class="space-y-2">
      {#each results as result, i}
        <div class="border border-border rounded-lg p-4 bg-card hover:bg-muted/20 transition-colors">
          <div class="flex items-center justify-between gap-4">
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-foreground truncate">
                {result.fileName}
              </p>
              <div class="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span>
                  {getFormatLabel(result.originalFormat)} → {getFormatLabel(result.targetFormat)}
                </span>
                <span>•</span>
                <span>{formatFileSize(result.convertedSize)}</span>
                <span>•</span>
                <span>{result.width} × {result.height}</span>
              </div>
            </div>
            
            <button
              type="button"
              on:click={() => handleDownloadSingle(result)}
              class="flex-shrink-0 px-3 py-1.5 text-xs font-medium text-primary hover:text-primary-foreground hover:bg-primary border border-primary rounded transition-all duration-200"
            >
              Unduh
            </button>
          </div>
        </div>
      {/each}
    </div>
  </div>
{/if}
