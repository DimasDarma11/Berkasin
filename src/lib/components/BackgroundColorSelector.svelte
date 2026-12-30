<script lang="ts">
  export let backgroundColor: string = 'transparent';
  export let onChange: (color: string) => void = () => {};

  const presetColors = [
    { value: 'transparent', label: 'Transparan', color: null },
    { value: '#FFFFFF', label: 'Putih', color: '#FFFFFF' },
    { value: '#F3F4F6', label: 'Abu Terang', color: '#F3F4F6' },
    { value: '#E5E7EB', label: 'Abu', color: '#E5E7EB' },
    { value: '#3B82F6', label: 'Biru', color: '#3B82F6' },
    { value: '#EF4444', label: 'Merah', color: '#EF4444' },
  ];

  let customColor = '#FFFFFF';
  let showCustomPicker = false;

  function handlePresetSelect(value: string) {
    backgroundColor = value;
    showCustomPicker = false;
    onChange(value);
  }

  function handleCustomColor() {
    backgroundColor = customColor;
    onChange(customColor);
  }
</script>

<div>
  <label class="block text-sm font-semibold text-foreground mb-2">
    Warna Background
  </label>
  
  <div class="grid grid-cols-3 gap-2">
    {#each presetColors as preset}
      <button
        type="button"
        on:click={() => handlePresetSelect(preset.value)}
        class="relative p-2 border rounded-lg text-left transition-all {backgroundColor === preset.value
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50'}"
      >
        <div class="flex items-center gap-2">
          {#if preset.color}
            <div 
              class="w-6 h-6 rounded border border-border flex-shrink-0"
              style="background-color: {preset.color};"
            />
          {:else}
            <div class="w-6 h-6 rounded border border-border flex-shrink-0 bg-gradient-to-br from-gray-100 to-gray-200" style="background-image: repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.05) 4px, rgba(0,0,0,0.05) 8px);">
            </div>
          {/if}
          <span class="text-xs font-medium">{preset.label}</span>
        </div>
      </button>
    {/each}
    
    <!-- Custom Color -->
    <button
      type="button"
      on:click={() => showCustomPicker = !showCustomPicker}
      class="relative p-2 border rounded-lg text-left transition-all {showCustomPicker
        ? 'border-primary bg-primary/5'
        : 'border-border hover:border-primary/50'}"
    >
      <div class="flex items-center gap-2">
        <div 
          class="w-6 h-6 rounded border border-border flex-shrink-0"
          style="background-color: {customColor};"
        />
        <span class="text-xs font-medium">Custom</span>
      </div>
    </button>
  </div>
  
  {#if showCustomPicker}
    <div class="mt-2 p-3 border border-border rounded-lg bg-card">
      <label class="block text-xs font-medium text-foreground mb-2">
        Pilih Warna Custom
      </label>
      <div class="flex gap-2">
        <input
          type="color"
          bind:value={customColor}
          class="w-12 h-9 rounded border border-border cursor-pointer"
        />
        <input
          type="text"
          bind:value={customColor}
          placeholder="#FFFFFF"
          class="flex-1 h-9 px-3 bg-background border border-input rounded text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="button"
          on:click={handleCustomColor}
          class="px-3 h-9 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          Pakai
        </button>
      </div>
    </div>
  {/if}
</div>
