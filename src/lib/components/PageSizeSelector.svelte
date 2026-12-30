<script lang="ts">
  export let pageSize: 'A4' | 'Letter' | 'fit' = 'A4';
  export let onChange: (size: 'A4' | 'Letter' | 'fit') => void = () => {};

  const options: Array<{ value: 'A4' | 'Letter' | 'fit'; label: string; description: string }> = [
    { value: 'A4', label: 'A4', description: '210 × 297 mm' },
    { value: 'Letter', label: 'Letter', description: '8.5 × 11 inch' },
    { value: 'fit', label: 'Fit Image', description: 'Sesuai ukuran gambar' }
  ];

  function handleChange(value: 'A4' | 'Letter' | 'fit') {
    pageSize = value;
    onChange(value);
  }
</script>

<div>
  <label class="block text-sm font-semibold text-foreground mb-2">
    Ukuran Kertas PDF
  </label>
  <div class="grid grid-cols-3 gap-2">
    {#each options as option}
      <button
        type="button"
        on:click={() => handleChange(option.value)}
        class="p-2 border rounded-lg text-left transition-all {pageSize === option.value
          ? 'border-primary bg-primary/5 text-foreground'
          : 'border-border hover:border-primary/50 text-muted-foreground hover:text-foreground'}"
      >
        <div class="text-sm font-medium">{option.label}</div>
        <div class="text-xs opacity-70">{option.description}</div>
      </button>
    {/each}
  </div>
</div>
