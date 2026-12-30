<script lang="ts">
  import type { ImageFormat } from '../utils/formatConverter';
  import { getFormatLabel } from '../utils/formatConverter';

  export let currentFormat: ImageFormat;
  export let selectedFormat: ImageFormat;
  export let onFormatChange: (format: ImageFormat) => void;

  const formats: ImageFormat[] = ['jpeg', 'png', 'webp', 'gif'];

  function handleSelect(format: ImageFormat) {
    if (format !== currentFormat) {
      selectedFormat = format;
      onFormatChange(format);
    }
  }

  $: isCurrentFormat = (format: ImageFormat) => format === currentFormat;
</script>

<div class="space-y-3">
  <div class="grid grid-cols-4 gap-3">
    {#each formats as format}
      <button
        type="button"
        disabled={isCurrentFormat(format)}
        on:click={() => handleSelect(format)}
        class="relative p-4 border-2 rounded-lg text-center transition-all duration-200
          {selectedFormat === format && !isCurrentFormat(format)
            ? 'border-primary bg-primary/5'
            : isCurrentFormat(format)
            ? 'border-border bg-muted cursor-not-allowed opacity-50'
            : 'border-border hover:border-primary/40 hover:bg-muted/30'}"
      >
        <div class="flex flex-col items-center gap-2">
          <!-- Format icon -->
          <div class="w-10 h-10 rounded-lg flex items-center justify-center transition-colors
            {selectedFormat === format && !isCurrentFormat(format)
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground'}">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              {#if format === 'jpeg'}
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              {:else if format === 'png'}
                <path stroke-linecap="round" stroke-linejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/>
              {:else}
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              {/if}
            </svg>
          </div>
          
          <!-- Format label -->
          <div>
            <p class="text-sm font-semibold text-foreground">
              {getFormatLabel(format)}
            </p>
            {#if isCurrentFormat(format)}
              <p class="text-xs text-muted-foreground mt-0.5">Saat ini</p>
            {/if}
          </div>
        </div>
      </button>
    {/each}
  </div>

  <!-- Info -->
  <div class="p-3 bg-muted/50 border border-border rounded-lg">
    <p class="text-xs text-muted-foreground leading-relaxed">
      {#if selectedFormat === 'jpeg'}
        <strong>JPG:</strong> Cocok untuk foto, ukuran lebih kecil tapi kehilangan sedikit kualitas.
      {:else if selectedFormat === 'png'}
        <strong>PNG:</strong> Lossless dan mendukung transparansi, ukuran lebih besar.
      {:else if selectedFormat === 'webp'}
        <strong>WebP:</strong> Format modern, ukuran kecil dengan kualitas tinggi.
      {:else}
        <strong>GIF:</strong> Mendukung animasi dan transparansi sederhana, cocok untuk grafis.
      {/if}
    </p>
  </div>
</div>
