<script lang="ts">
  import type { ImageFormat } from '../utils/formatConverter';

  export let format: ImageFormat;
  export let quality: number = 0.95;
  export let onQualityChange: (quality: number) => void;

  // PNG adalah lossless, tidak butuh quality slider
  $: showSlider = format === 'jpeg' || format === 'webp';
  
  function handleChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const newQuality = parseInt(target.value) / 100;
    quality = newQuality;
    onQualityChange(newQuality);
  }
  
  $: qualityPercent = Math.round(quality * 100);
  $: qualityLabel = qualityPercent >= 90 ? 'Sangat Tinggi' : 
                     qualityPercent >= 75 ? 'Tinggi' :
                     qualityPercent >= 60 ? 'Sedang' : 'Rendah';
</script>

{#if showSlider}
  <div class="space-y-3">
    <div class="flex items-baseline justify-between">
      <label class="text-sm font-semibold text-foreground">
        Kualitas
      </label>
      <span class="text-sm text-muted-foreground">
        {qualityPercent}% · <span class="text-foreground font-medium">{qualityLabel}</span>
      </span>
    </div>
    
    <div class="relative">
      <input
        type="range"
        min="50"
        max="100"
        step="5"
        value={qualityPercent}
        on:input={handleChange}
        class="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-primary
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-110
          [&::-moz-range-thumb]:w-4
          [&::-moz-range-thumb]:h-4
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-primary
          [&::-moz-range-thumb]:border-0
          [&::-moz-range-thumb]:cursor-pointer"
      />
      
      <!-- Track fill -->
      <div 
        class="absolute top-1 left-0 h-2 bg-primary rounded-lg pointer-events-none -z-10"
        style="width: {qualityPercent}%"
      ></div>
    </div>
    
    <div class="flex justify-between text-xs text-muted-foreground">
      <span>Ukuran lebih kecil</span>
      <span>Kualitas lebih baik</span>
    </div>
  </div>
{:else}
  <!-- Tidak ada slider untuk PNG -->
{/if}
