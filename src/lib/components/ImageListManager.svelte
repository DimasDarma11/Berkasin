<script lang="ts">
  import { onMount } from 'svelte';
  import { createEventDispatcher } from 'svelte';
  
  export let images: File[] = [];

  const dispatch = createEventDispatcher<{
    update: File[];
  }>();

  let previews: { file: File; url: string; index: number; id: string }[] = [];
  let draggedIndex: number | null = null;
  let touchStartY: number = 0;
  let touchStartX: number = 0;
  let fileInput: HTMLInputElement;

  $: {
    // Generate previews when images change - ALWAYS regenerate
    console.log('Images changed, count:', images.length);
    updatePreviews();
  }

  function updatePreviews() {
    // Revoke ALL old URLs
    previews.forEach(p => URL.revokeObjectURL(p.url));
    
    // Create completely new previews - no caching
    previews = images.map((file, index) => ({
      file,
      url: URL.createObjectURL(file),
      index,
      id: `${file.name}-${file.size}-${index}-${Date.now()}`
    }));
    
    console.log('Previews updated, count:', previews.length);
  }

  function removeImage(index: number) {
    // Revoke URL untuk file yang dihapus
    if (previews[index]) {
      URL.revokeObjectURL(previews[index].url);
    }
    
    // Update images array
    const newImages = images.filter((_, i) => i !== index);
    images = newImages;
    
    // Dispatch ke parent
    dispatch('update', newImages);
  }

  // Desktop drag & drop
  function handleDragStart(e: DragEvent, index: number) {
    draggedIndex = index;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', index.toString());
    }
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }
  }

  function handleDrop(e: DragEvent, dropIndex: number) {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) return;
    
    const newImages = [...images];
    const [draggedItem] = newImages.splice(draggedIndex, 1);
    newImages.splice(dropIndex, 0, draggedItem);
    
    images = newImages;
    dispatch('update', images);
    draggedIndex = null;
  }

  function handleDragEnd() {
    draggedIndex = null;
  }

  // Mobile touch drag & drop
  function handleTouchStart(e: TouchEvent, index: number) {
    draggedIndex = index;
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }

  function handleTouchMove(e: TouchEvent) {
    if (draggedIndex === null) return;
    
    // Prevent scroll while dragging
    e.preventDefault();
    
    const touch = e.touches[0];
    const deltaY = touch.clientY - touchStartY;
    const deltaX = touch.clientX - touchStartX;
    
    // Check if significant movement (more vertical than horizontal for reorder)
    if (Math.abs(deltaY) > 50 && Math.abs(deltaY) > Math.abs(deltaX)) {
      // Find target index based on touch position
      const targetElement = document.elementFromPoint(touch.clientX, touch.clientY);
      const gridItem = targetElement?.closest('[data-index]');
      
      if (gridItem) {
        const targetIndex = parseInt(gridItem.getAttribute('data-index') || '0');
        if (targetIndex !== draggedIndex && targetIndex >= 0 && targetIndex < images.length) {
          // Swap items
          const newImages = [...images];
          const [draggedItem] = newImages.splice(draggedIndex, 1);
          newImages.splice(targetIndex, 0, draggedItem);
          images = newImages;
          dispatch('update', images);
          draggedIndex = targetIndex;
          touchStartY = touch.clientY;
          touchStartX = touch.clientX;
        }
      }
    }
  }

  function handleTouchEnd() {
    draggedIndex = null;
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function triggerFileInput() {
    fileInput?.click();
  }

  async function handleFileInputChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const files = target.files;
    
    if (files && files.length > 0) {
      console.log('Adding files, current count:', images.length);
      console.log('New files count:', files.length);
      
      // Create new array dengan spread
      const newFiles = Array.from(files);
      const updatedImages = [...images, ...newFiles];
      
      console.log('Total after add:', updatedImages.length);
      
      // Update images - trigger reactivity
      images = updatedImages;
      
      // Dispatch ke parent
      dispatch('update', updatedImages);
      
      // Reset input
      target.value = '';
    }
  }

  onMount(() => {
    return () => {
      // Cleanup URLs on unmount
      previews.forEach(p => URL.revokeObjectURL(p.url));
    };
  });
</script>

<!-- Hidden file input for adding more photos -->
<input
  bind:this={fileInput}
  type="file"
  accept="image/*"
  multiple
  on:change={handleFileInputChange}
  class="hidden"
/>

<div class="space-y-2">
  <div class="text-sm font-medium text-foreground">
    {images.length} gambar dipilih
  </div>
  
  <div class="grid grid-cols-2 gap-2">
    {#each previews as preview (preview.id)}
      <div
        data-index={preview.index}
        draggable={true}
        on:dragstart={(e) => handleDragStart(e, preview.index)}
        on:dragover={handleDragOver}
        on:drop={(e) => handleDrop(e, preview.index)}
        on:dragend={handleDragEnd}
        on:touchstart={(e) => handleTouchStart(e, preview.index)}
        on:touchmove={handleTouchMove}
        on:touchend={handleTouchEnd}
        class="relative group border-2 rounded-lg overflow-hidden transition-all touch-none {draggedIndex === preview.index 
          ? 'opacity-50 border-primary scale-95' 
          : 'border-border hover:border-primary/50'}"
        style="aspect-ratio: 4/3;"
      >
        <!-- Thumbnail -->
        <img 
          src={preview.url} 
          alt={preview.file.name}
          class="w-full h-full object-cover pointer-events-none"
        />
        
        <!-- Overlay Info -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div class="absolute bottom-0 left-0 right-0 p-2 text-white">
            <div class="text-xs font-medium truncate mb-0.5">
              {preview.file.name}
            </div>
            <div class="text-xs opacity-80">
              {formatFileSize(preview.file.size)}
            </div>
          </div>
        </div>
        
        <!-- Order Number Badge -->
        <div class="absolute top-2 left-2 px-2 py-0.5 bg-background/90 backdrop-blur-sm border border-border rounded text-xs font-medium text-foreground shadow-sm">
          {preview.index + 1}
        </div>
        
        <!-- Remove Button -->
        <button
          type="button"
          on:click={() => removeImage(preview.index)}
          class="absolute top-2 right-2 w-6 h-6 bg-background/90 backdrop-blur-sm border border-border hover:border-destructive hover:bg-destructive hover:text-destructive-foreground text-muted-foreground rounded flex items-center justify-center transition-all hover:scale-110 shadow-sm"
          title="Hapus"
        >
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="3">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    {/each}
    
    <!-- Add More Button -->
    <button
      type="button"
      on:click={triggerFileInput}
      class="relative border-2 border-dashed border-border hover:border-primary/50 rounded-lg transition-all hover:bg-muted/30 flex flex-col items-center justify-center gap-2 cursor-pointer"
      style="aspect-ratio: 4/3;"
    >
      <svg class="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
      </svg>
      <span class="text-xs font-medium text-muted-foreground">Tambah Foto</span>
    </button>
  </div>
  
  <p class="text-xs text-muted-foreground">
    💡 Geser gambar untuk mengubah urutan • Touch & hold di mobile
  </p>
</div>
