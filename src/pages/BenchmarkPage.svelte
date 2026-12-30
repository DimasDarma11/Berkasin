<script lang="ts">
  import { link } from 'svelte-spa-router';
  import FileInput from '../lib/components/FileInput.svelte';
  import { removeImageBackground, type RemoveBackgroundResult } from '../lib/utils/backgroundRemover';
  import { removeBackgroundBiRefNet, type BiRefNetResult } from '../lib/utils/birefnetRemover';

  interface BenchmarkResult {
    model: 'imgly' | 'birefnet';
    success: boolean;
    inferenceTime: number;
    totalTime: number;
    downloadTime: number;
    originalSize: number;
    resultSize: number;
    width: number;
    height: number;
    peakMemory: number;
    previewUrl: string;
    error?: string;
  }

  let selectedFile: File | null = null;
  let previewUrl: string = '';
  let isProcessing = false;
  let results: BenchmarkResult[] = [];
  let currentModel: string = '';
  
  async function handleFileSelected(file: File) {
    selectedFile = file;
    
    // Create preview
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    
    // Clear previous results
    results = [];
  }

  function handleFileError(message: string) {
    alert(message);
  }

  async function runBenchmark() {
    if (!selectedFile) return;
    
    isProcessing = true;
    results = [];
    
    // Test 1: IMG.LY Background Removal
    console.log('=== Testing IMG.LY ===');
    currentModel = 'IMG.LY Background Removal';
    
    const imglyStart = performance.now();
    try {
      const imglyResult = await removeImageBackground(
        selectedFile,
        { backgroundColor: 'transparent', quality: 0.95 },
        (progress) => {
          console.log('IMG.LY:', progress);
        }
      );
      
      const imglyTotal = performance.now() - imglyStart;
      const imglyBlob = imglyResult.blob;
      const imglyUrl = URL.createObjectURL(imglyBlob);
      
      results = [...results, {
        model: 'imgly',
        success: true,
        inferenceTime: imglyTotal, // IMG.LY doesn't separate download/inference
        totalTime: imglyTotal,
        downloadTime: 0,
        originalSize: selectedFile.size,
        resultSize: imglyBlob.size,
        width: imglyResult.width,
        height: imglyResult.height,
        peakMemory: 0, // Not measured
        previewUrl: imglyUrl,
      }];
      
      console.log(`IMG.LY completed in ${imglyTotal.toFixed(0)}ms`);
    } catch (err) {
      console.error('IMG.LY failed:', err);
      results = [...results, {
        model: 'imgly',
        success: false,
        inferenceTime: 0,
        totalTime: performance.now() - imglyStart,
        downloadTime: 0,
        originalSize: selectedFile.size,
        resultSize: 0,
        width: 0,
        height: 0,
        peakMemory: 0,
        previewUrl: '',
        error: err instanceof Error ? err.message : 'Unknown error',
      }];
    }
    
    // Test 2: BiRefNet-Lite
    console.log('=== Testing BiRefNet-Lite ===');
    currentModel = 'BiRefNet-Lite';
    
    const birefnetStart = performance.now();
    try {
      const birefnetResult = await removeBackgroundBiRefNet(
        selectedFile,
        (progress) => {
          console.log('BiRefNet:', progress);
        }
      );
      
      const birefnetTotal = performance.now() - birefnetStart;
      const birefnetBlob = birefnetResult.blob;
      const birefnetUrl = URL.createObjectURL(birefnetBlob);
      
      results = [...results, {
        model: 'birefnet',
        success: true,
        inferenceTime: birefnetResult.inferenceTime,
        totalTime: birefnetTotal,
        downloadTime: birefnetResult.downloadTime,
        originalSize: selectedFile.size,
        resultSize: birefnetBlob.size,
        width: birefnetResult.width,
        height: birefnetResult.height,
        peakMemory: birefnetResult.peakMemory,
        previewUrl: birefnetUrl,
      }];
      
      console.log(`BiRefNet completed in ${birefnetTotal.toFixed(0)}ms (inference: ${birefnetResult.inferenceTime.toFixed(0)}ms)`);
    } catch (err) {
      console.error('BiRefNet failed:', err);
      results = [...results, {
        model: 'birefnet',
        success: false,
        inferenceTime: 0,
        totalTime: performance.now() - birefnetStart,
        downloadTime: 0,
        originalSize: selectedFile.size,
        resultSize: 0,
        width: 0,
        height: 0,
        peakMemory: 0,
        previewUrl: '',
        error: err instanceof Error ? err.message : 'Unknown error',
      }];
    }
    
    isProcessing = false;
    currentModel = '';
  }

  function formatTime(ms: number): string {
    return ms > 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms.toFixed(0)}ms`;
  }

  function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  function downloadResult(result: BenchmarkResult) {
    if (!result.previewUrl) return;
    
    const a = document.createElement('a');
    a.href = result.previewUrl;
    a.download = `result-${result.model}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
</script>

<div class="max-w-5xl mx-auto px-6 py-6">
  <div class="max-w-4xl">
    <a 
      href="/"
      use:link
      class="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200 mb-4"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
      </svg>
      Kembali
    </a>
    
    <div class="mb-6">
      <h1 class="text-2xl font-semibold tracking-tight text-foreground mb-1.5">
        🧪 PoC: BiRefNet-Lite Benchmark
      </h1>
      <p class="text-sm text-muted-foreground">
        Perbandingan real-world antara IMG.LY dan BiRefNet-Lite
      </p>
    </div>

    <div class="space-y-4">
      <!-- Warning Notice -->
      <div class="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-lg">
        <p class="text-sm text-amber-900 dark:text-amber-200">
          ⚠️ <strong>Proof of Concept</strong> - Halaman ini untuk testing saja, tidak untuk production.
        </p>
      </div>

      <!-- File Upload -->
      {#if !selectedFile}
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Upload Test Image
          </label>
          <FileInput 
            onFileSelected={handleFileSelected}
            onError={handleFileError}
          />
        </div>
      {:else}
        <!-- Preview -->
        <div>
          <label class="block text-sm font-semibold text-foreground mb-2">
            Original Image
          </label>
          <div class="relative rounded-lg overflow-hidden border border-border bg-card">
            <img 
              src={previewUrl} 
              alt="Original" 
              class="w-full h-auto object-contain max-h-96"
            />
            <div class="p-3 border-t border-border bg-muted/30">
              <p class="text-sm font-medium text-foreground">{selectedFile.name}</p>
              <p class="text-xs text-muted-foreground mt-0.5">
                {formatBytes(selectedFile.size)}
              </p>
            </div>
          </div>
          
          <button
            type="button"
            on:click={() => {
              selectedFile = null;
              if (previewUrl) URL.revokeObjectURL(previewUrl);
              previewUrl = '';
              results = [];
            }}
            class="mt-2 text-sm text-muted-foreground hover:text-foreground"
          >
            Ganti foto
          </button>
        </div>

        <!-- Run Benchmark Button -->
        {#if results.length === 0 && !isProcessing}
          <button
            type="button"
            on:click={runBenchmark}
            class="w-full h-10 px-4 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium rounded-lg transition-colors"
          >
            🚀 Run Benchmark
          </button>
        {/if}

        <!-- Processing State -->
        {#if isProcessing}
          <div class="text-center py-8">
            <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <svg class="w-8 h-8 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <p class="text-sm font-medium text-foreground mb-1">
              Testing: {currentModel}
            </p>
            <p class="text-xs text-muted-foreground">
              Mohon tunggu, sedang benchmark...
            </p>
          </div>
        {/if}

        <!-- Results -->
        {#if results.length > 0}
          <div class="space-y-6">
            <h2 class="text-lg font-semibold text-foreground">Hasil Benchmark</h2>
            
            <!-- Results Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              {#each results as result}
                <div class="border border-border rounded-lg overflow-hidden bg-card">
                  <!-- Preview -->
                  {#if result.success && result.previewUrl}
                    <div class="relative aspect-square bg-[repeating-linear-gradient(45deg,#f9fafb_0,#f9fafb_10px,#f3f4f6_10px,#f3f4f6_20px)] dark:bg-[repeating-linear-gradient(45deg,#1f2937_0,#1f2937_10px,#111827_10px,#111827_20px)]">
                      <img 
                        src={result.previewUrl} 
                        alt={result.model}
                        class="w-full h-full object-contain"
                      />
                    </div>
                  {:else}
                    <div class="aspect-square bg-red-50 dark:bg-red-950/20 flex items-center justify-center">
                      <p class="text-sm text-red-600 dark:text-red-400">❌ Failed</p>
                    </div>
                  {/if}
                  
                  <!-- Stats -->
                  <div class="p-4 space-y-2">
                    <h3 class="text-sm font-semibold text-foreground uppercase tracking-wide">
                      {result.model === 'imgly' ? 'IMG.LY' : 'BiRefNet-Lite'}
                    </h3>
                    
                    {#if result.success}
                      <dl class="space-y-1 text-xs">
                        <div class="flex justify-between">
                          <dt class="text-muted-foreground">Total Time:</dt>
                          <dd class="font-medium text-foreground">{formatTime(result.totalTime)}</dd>
                        </div>
                        <div class="flex justify-between">
                          <dt class="text-muted-foreground">Inference:</dt>
                          <dd class="font-medium text-foreground">{formatTime(result.inferenceTime)}</dd>
                        </div>
                        {#if result.downloadTime > 0}
                          <div class="flex justify-between">
                            <dt class="text-muted-foreground">Download:</dt>
                            <dd class="font-medium text-foreground">{formatTime(result.downloadTime)}</dd>
                          </div>
                        {/if}
                        <div class="flex justify-between">
                          <dt class="text-muted-foreground">Resolution:</dt>
                          <dd class="font-medium text-foreground">{result.width}x{result.height}</dd>
                        </div>
                        <div class="flex justify-between">
                          <dt class="text-muted-foreground">Output Size:</dt>
                          <dd class="font-medium text-foreground">{formatBytes(result.resultSize)}</dd>
                        </div>
                      </dl>
                      
                      <button
                        type="button"
                        on:click={() => downloadResult(result)}
                        class="w-full mt-3 h-8 px-3 bg-muted hover:bg-muted/80 text-sm font-medium rounded transition-colors"
                      >
                        Download Result
                      </button>
                    {:else}
                      <p class="text-xs text-red-600 dark:text-red-400">
                        Error: {result.error || 'Unknown error'}
                      </p>
                    {/if}
                  </div>
                </div>
              {/each}
            </div>

            <!-- Comparison Table -->
            <div class="border border-border rounded-lg overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-muted">
                  <tr>
                    <th class="text-left p-3 font-semibold text-foreground">Metric</th>
                    <th class="text-right p-3 font-semibold text-foreground">IMG.LY</th>
                    <th class="text-right p-3 font-semibold text-foreground">BiRefNet-Lite</th>
                    <th class="text-center p-3 font-semibold text-foreground">Winner</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  {#if results.length === 2}
                    {@const imgly = results.find(r => r.model === 'imgly')}
                    {@const birefnet = results.find(r => r.model === 'birefnet')}
                    
                    {#if imgly && birefnet}
                      <tr>
                        <td class="p-3 text-muted-foreground">Total Time</td>
                        <td class="p-3 text-right font-medium">{formatTime(imgly.totalTime)}</td>
                        <td class="p-3 text-right font-medium">{formatTime(birefnet.totalTime)}</td>
                        <td class="p-3 text-center">
                          {imgly.totalTime < birefnet.totalTime ? '🏆 IMG.LY' : '🏆 BiRefNet'}
                        </td>
                      </tr>
                      <tr>
                        <td class="p-3 text-muted-foreground">Inference Time</td>
                        <td class="p-3 text-right font-medium">{formatTime(imgly.inferenceTime)}</td>
                        <td class="p-3 text-right font-medium">{formatTime(birefnet.inferenceTime)}</td>
                        <td class="p-3 text-center">
                          {imgly.inferenceTime < birefnet.inferenceTime ? '🏆 IMG.LY' : '🏆 BiRefNet'}
                        </td>
                      </tr>
                      <tr>
                        <td class="p-3 text-muted-foreground">Output Size</td>
                        <td class="p-3 text-right font-medium">{formatBytes(imgly.resultSize)}</td>
                        <td class="p-3 text-right font-medium">{formatBytes(birefnet.resultSize)}</td>
                        <td class="p-3 text-center text-muted-foreground">-</td>
                      </tr>
                    {/if}
                  {/if}
                </tbody>
              </table>
            </div>

            <!-- Reset Button -->
            <button
              type="button"
              on:click={() => {
                results = [];
              }}
              class="w-full h-10 px-4 bg-muted hover:bg-muted/80 text-sm font-medium rounded-lg transition-colors"
            >
              🔄 Run Again
            </button>
          </div>
        {/if}
      {/if}
    </div>
  </div>
</div>
