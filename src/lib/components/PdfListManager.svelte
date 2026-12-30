<script lang="ts">
  import { onMount } from 'svelte';
  import { createEventDispatcher } from 'svelte';
  import { getPdfPageCount } from '../utils/pdfMerger';
  
  export let files: File[] = [];

  const dispatch = createEventDispatcher<{
    update: File[];
  }>();

  let pdfInfos: { file: File; pageCount: number; loading: boolean; id: string; index: number }[] = [];
  let draggedIndex: number | null = null;
  let touchStartY: number = 0;
  let touchStartX: number = 0;
  let fileInput: HTMLInputElement;

  $: {
    // Update PDF infos when files change
    console.log('PDF files changed, count:', files.length);
    updatePdfInfos();
  }

  async function updatePdfInfos() {
    // Create new infos untuk semua files dengan index yang benar
    const newInfos = files.map((file, index) => ({
      file,
      pageCount: 0,
      loading: true,
      index: index, // Real index
      id: `pdf-${Date.now()}-${Math.random()}-${index}` // Unique ID
    }));
    
    pdfInfos = newInfos;

    // Load page counts asynchronously
    for (let i = 0; i < files.length; i++) {
      const pageCount = await getPdfPageCount(files[i]);
      pdfInfos[i].pageCount = pageCount;
      pdfInfos[i].loading = false;
      pdfInfos = [...pdfInfos]; // Trigger reactivity
    }
    
    console.log('PDF infos updated, count:', pdfInfos.length);
  }

  function removeFile(index: number) {
    const newFiles = files.filter((_, i) => i !== index);
    files = newFiles;
    dispatch('update', newFiles);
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
    
    const newFiles = [...files];
    const [draggedItem] = newFiles.splice(draggedIndex, 1);
    newFiles.splice(dropIndex, 0, draggedItem);
    
    files = newFiles;
    dispatch('update', newFiles);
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
    
    e.preventDefault();
    
    const touch = e.touches[0];
    const deltaY = touch.clientY - touchStartY;
    
    if (Math.abs(deltaY) > 50) {
      const targetElement = document.elementFromPoint(touch.clientX, touch.clientY);
      const listItem = targetElement?.closest('[data-pdf-index]');
      
      if (listItem) {
        const targetIndex = parseInt(listItem.getAttribute('data-pdf-index') || '0');
        if (targetIndex !== draggedIndex && targetIndex >= 0 && targetIndex < files.length) {
          const newFiles = [...files];
          const [draggedItem] = newFiles.splice(draggedIndex, 1);
          newFiles.splice(targetIndex, 0, draggedItem);
          files = newFiles;
          dispatch('update', newFiles);
          draggedIndex = targetIndex;
          touchStartY = touch.clientY;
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
    const selectedFiles = target.files;
    
    if (selectedFiles && selectedFiles.length > 0) {
      console.log('Adding PDF files, current count:', files.length);
      console.log('New PDF files count:', selectedFiles.length);
      
      const newFiles = Array.from(selectedFiles);
      const updatedFiles = [...files, ...newFiles];
      
      console.log('Total PDF after add:', updatedFiles.length);
      
      files = updatedFiles;
      dispatch('update', updatedFiles);
      
      target.value = '';
    }
  }
</script>

<!-- Hidden file input for adding more PDFs -->
<input
  bind:this={fileInput}
  type="file"
  accept="application/pdf"
  multiple
  on:change={handleFileInputChange}
  class="hidden"
/>

<div class="space-y-2">
  <div class="text-sm font-medium text-foreground">
    {files.length} file PDF dipilih
  </div>
  
  <div class="space-y-2">
    {#each pdfInfos as pdfInfo (pdfInfo.id)}
      <div
        data-pdf-index={pdfInfo.index}
        draggable={true}
        on:dragstart={(e) => handleDragStart(e, pdfInfo.index)}
        on:dragover={handleDragOver}
        on:drop={(e) => handleDrop(e, pdfInfo.index)}
        on:dragend={handleDragEnd}
        on:touchstart={(e) => handleTouchStart(e, pdfInfo.index)}
        on:touchmove={handleTouchMove}
        on:touchend={handleTouchEnd}
        class="relative group flex items-center gap-3 p-3 border-2 rounded-lg transition-all cursor-move touch-none {draggedIndex === pdfInfo.index
          ? 'opacity-50 border-primary scale-98' 
          : 'border-border hover:border-primary/50'}"
      >
        <!-- Order Number Badge -->
        <div class="flex-shrink-0 px-2 py-0.5 bg-background border border-border rounded text-xs font-medium text-foreground">
          {pdfInfo.index + 1}
        </div>
        
        <!-- PDF Icon -->
        <div class="flex-shrink-0 text-primary">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6M9 16h6" />
          </svg>
        </div>
        
        <!-- File Info -->
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-foreground truncate">
            {pdfInfo.file.name}
          </div>
          <div class="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
            <span>{formatFileSize(pdfInfo.file.size)}</span>
            <span>•</span>
            {#if pdfInfo.loading}
              <span class="animate-pulse">Memuat...</span>
            {:else}
              <span>{pdfInfo.pageCount} halaman</span>
            {/if}
          </div>
        </div>
        
        <!-- Remove Button -->
        <button
          type="button"
          on:click={() => removeFile(pdfInfo.index)}
          class="flex-shrink-0 w-8 h-8 bg-background border border-border hover:border-destructive hover:bg-destructive hover:text-destructive-foreground text-muted-foreground rounded flex items-center justify-center transition-all hover:scale-110"
          title="Hapus"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    {/each}
    
    <!-- Add More Button -->
    <button
      type="button"
      on:click={triggerFileInput}
      class="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-border hover:border-primary/50 rounded-lg transition-all hover:bg-muted/30 cursor-pointer"
    >
      <svg class="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
      </svg>
      <span class="text-sm font-medium text-muted-foreground">Tambah File PDF</span>
    </button>
  </div>
  
  <p class="text-xs text-muted-foreground">
    💡 Geser file untuk mengubah urutan • Touch & hold di mobile
  </p>
</div>
