<script lang="ts">
  import { RESIZE_PRESETS, type ResizePreset } from '../utils/imageResizer';

  export let selectedPreset: ResizePreset | null = null;
  export let onPresetChange: (preset: ResizePreset) => void;

  function handleSelect(preset: ResizePreset) {
    selectedPreset = preset;
    onPresetChange(preset);
  }
</script>

<div class="space-y-3">
  <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
    {#each RESIZE_PRESETS as preset}
      <button
        type="button"
        on:click={() => handleSelect(preset)}
        class="text-left p-3 border rounded-lg transition-all duration-200
          {selectedPreset?.id === preset.id
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/40 hover:bg-muted/30'}"
      >
        <p class="text-sm font-semibold text-foreground mb-0.5">
          {preset.name}
        </p>
        {#if preset.id !== 'custom'}
          <p class="text-xs text-muted-foreground">
            {preset.width} × {preset.height}
          </p>
        {/if}
        <p class="text-xs text-muted-foreground mt-0.5">
          {preset.description}
        </p>
      </button>
    {/each}
  </div>
</div>
