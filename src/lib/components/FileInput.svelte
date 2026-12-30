<script lang="ts">
  import { validateFile } from '../utils/fileValidator';

  // Props
  export let onFileSelected: (file: File) => void = () => {};
  export let onFilesSelected: (files: File[]) => void = () => {};
  export let onError: (message: string) => void = () => {};
  export let multiple: boolean = false;
  export let accept: string = 'image/jpeg,image/png,image/webp,image/gif,image/bmp,image/svg+xml,image/heic,image/heif';
  export let fileType: 'image' | 'pdf' = 'image'; // Menentukan jenis file yang diterima

  let fileInput: HTMLInputElement;
  let selectedFiles: File[] = [];
  let isDragging = false;

  async function handleFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const files = target.files;
    
    if (files && files.length > 0) {
      if (multiple) {
        await processFiles(Array.from(files));
      } else {
        await processFile(files[0]);
      }
    }
  }

  async function processFile(file: File) {
    // Validasi file berdasarkan tipe
    let error: string | null = null;
    
    if (fileType === 'image') {
      error = await validateFile(file);
    } else if (fileType === 'pdf') {
      // Validasi PDF
      if (file.type !== 'application/pdf') {
        error = 'File harus berformat PDF';
      }
    }
    
    if (error) {
      onError(error);
      selectedFiles = [];
      if (fileInput) fileInput.value = '';
      return;
    }

    // File valid
    selectedFiles = [file];
    onFileSelected(file);
  }

  async function processFiles(files: File[]) {
    const validFiles: File[] = [];
    const errors: string[] = [];
    
    for (const file of files) {
      let error: string | null = null;
      
      if (fileType === 'image') {
        error = await validateFile(file);
      } else if (fileType === 'pdf') {
        if (file.type !== 'application/pdf') {
          error = 'Harus berformat PDF';
        }
      }
      
      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    }
    
    if (errors.length > 0) {
      onError(errors.join('\n'));
    }
    
    if (validFiles.length > 0) {
      selectedFiles = validFiles;
      onFilesSelected(validFiles);
    } else {
      selectedFiles = [];
      if (fileInput) fileInput.value = '';
    }
  }

  function handleClick() {
    fileInput?.click();
  }

  // Drag and drop handlers
  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    isDragging = true;
  }

  function handleDragLeave() {
    isDragging = false;
  }

  async function handleDrop(event: DragEvent) {
    event.preventDefault();
    isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      if (multiple) {
        await processFiles(Array.from(files));
      } else {
        await processFile(files[0]);
      }
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1000) return `${bytes} B`;
    if (bytes < 1000000) return `${(bytes / 1000).toFixed(1)} KB`;
    return `${(bytes / 1000000).toFixed(1)} MB`;
  }
  
  $: totalSize = selectedFiles.reduce((sum, f) => sum + f.size, 0);
</script>

<div class="space-y-4">
  <!-- Hidden file input -->
  <input
    bind:this={fileInput}
    type="file"
    {accept}
    {multiple}
    on:change={handleFileChange}
    class="hidden"
  />

  <!-- Drop zone / Button -->
  <div
    role="button"
    tabindex="0"
    class="border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer
      {isDragging 
        ? 'border-primary bg-primary/5 scale-[0.99]' 
        : 'border-border hover:border-primary/50 hover:bg-muted/30'}"
    on:click={handleClick}
    on:keydown={(e) => e.key === 'Enter' && handleClick()}
    on:dragover={handleDragOver}
    on:dragleave={handleDragLeave}
    on:drop={handleDrop}
  >
    <svg
      class="mx-auto h-10 w-10 mb-3 transition-colors duration-200
        {isDragging ? 'text-primary' : 'text-muted-foreground'}"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      {#if fileType === 'pdf'}
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.5"
          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z M9 12h6M9 16h6"
        />
      {:else}
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.5"
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      {/if}
    </svg>

    {#if selectedFiles.length > 0}
      <div class="space-y-2">
        {#if multiple}
          <p class="text-sm font-medium text-foreground">
            {selectedFiles.length} file dipilih
          </p>
          <p class="text-xs text-muted-foreground">Total: {formatFileSize(totalSize)}</p>
        {:else}
          <p class="text-sm font-medium text-foreground truncate max-w-xs mx-auto">
            {selectedFiles[0].name}
          </p>
          <p class="text-xs text-muted-foreground">{formatFileSize(selectedFiles[0].size)}</p>
        {/if}
        <p class="text-xs text-muted-foreground mt-2">Klik untuk ganti</p>
      </div>
    {:else}
      <div class="space-y-1">
        <p class="text-sm font-medium text-foreground">
          {fileType === 'pdf' 
            ? (multiple ? 'Pilih file PDF atau seret ke sini' : 'Pilih file PDF atau seret ke sini')
            : (multiple ? 'Pilih foto atau seret ke sini' : 'Pilih foto atau seret ke sini')}
        </p>
        <p class="text-xs text-muted-foreground">
          {#if fileType === 'pdf'}
            PDF{multiple ? ' • Multiple files' : ''}
          {:else}
            JPG, PNG, WebP, GIF, BMP, SVG, HEIC{multiple ? ' • Multiple files' : ''}
          {/if}
        </p>
      </div>
    {/if}
  </div>
</div>
