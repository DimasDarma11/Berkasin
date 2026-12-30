<script lang="ts">
  import { calculateAspectRatio } from '../utils/imageResizer';

  export let originalWidth: number;
  export let originalHeight: number;
  export let width: number;
  export let height: number;
  export let maintainAspectRatio: boolean = true;
  export let onDimensionsChange: (w: number, h: number) => void;

  function handleWidthChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const newWidth = parseInt(target.value) || 1;

    if (maintainAspectRatio) {
      const calculated = calculateAspectRatio(originalWidth, originalHeight, newWidth, undefined);
      width = calculated.width;
      height = calculated.height;
    } else {
      width = newWidth;
    }

    onDimensionsChange(width, height);
  }

  function handleHeightChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const newHeight = parseInt(target.value) || 1;

    if (maintainAspectRatio) {
      const calculated = calculateAspectRatio(originalWidth, originalHeight, undefined, newHeight);
      width = calculated.width;
      height = calculated.height;
    } else {
      height = newHeight;
    }

    onDimensionsChange(width, height);
  }

  function toggleAspectRatio() {
    maintainAspectRatio = !maintainAspectRatio;
  }

  $: aspectRatio = (originalWidth / originalHeight).toFixed(2);
</script>

<div class="space-y-3">
  <div class="flex items-center justify-between">
    <span class="text-sm text-muted-foreground">
      Ukuran asli: <span class="text-foreground font-medium">{originalWidth} × {originalHeight}</span>
    </span>
    <span class="text-xs text-muted-foreground">
      Rasio: {aspectRatio}
    </span>
  </div>

  <div class="flex items-center gap-3">
    <!-- Width Input -->
    <div class="flex-1">
      <label class="block text-xs text-muted-foreground mb-1.5">Lebar (px)</label>
      <input
        type="number"
        min="1"
        max="10000"
        value={width}
        on:input={handleWidthChange}
        class="w-full h-9 px-3 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>

    <!-- Lock Icon -->
    <button
      type="button"
      on:click={toggleAspectRatio}
      class="mt-5 p-2 hover:bg-muted rounded transition-colors"
      title={maintainAspectRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
    >
      {#if maintainAspectRatio}
        <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
        </svg>
      {:else}
        <svg class="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
          <line x1="6" y1="18" x2="18" y2="6" stroke-linecap="round"/>
        </svg>
      {/if}
    </button>

    <!-- Height Input -->
    <div class="flex-1">
      <label class="block text-xs text-muted-foreground mb-1.5">Tinggi (px)</label>
      <input
        type="number"
        min="1"
        max="10000"
        value={height}
        on:input={handleHeightChange}
        class="w-full h-9 px-3 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  </div>

  <p class="text-xs text-muted-foreground">
    {#if maintainAspectRatio}
      <span class="text-primary">●</span> Aspect ratio terkunci — proporsi tetap terjaga
    {:else}
      <span class="text-muted-foreground">○</span> Aspect ratio bebas — bisa berubah proporsi
    {/if}
  </p>
</div>
