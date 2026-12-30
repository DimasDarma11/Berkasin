<script lang="ts">
  import { link } from 'svelte-spa-router';

  interface Tool {
    id: string;
    name: string;
    description: string;
    icon: string;
    path: string;
    available: boolean;
  }

  const tools: Tool[] = [
    {
      id: 'compress',
      name: 'Kompres Foto',
      description: 'Perkecil ukuran tanpa kehilangan kualitas',
      icon: 'compress',
      path: '/compress',
      available: true
    },
    {
      id: 'to-pdf',
      name: 'Foto ke PDF',
      description: 'Ubah foto menjadi dokumen PDF',
      icon: 'file-pdf',
      path: '/to-pdf',
      available: true
    },
    {
      id: 'merge-pdf',
      name: 'Gabung PDF',
      description: 'Satukan beberapa PDF',
      icon: 'merge',
      path: '/merge-pdf',
      available: true
    },
    {
      id: 'resize',
      name: 'Ubah Ukuran',
      description: 'Sesuaikan dimensi foto',
      icon: 'resize',
      path: '/resize',
      available: true
    },
    {
      id: 'crop',
      name: 'Hapus Background',
      description: 'Hapus background foto dengan AI',
      icon: 'crop',
      path: '/remove-bg',
      available: true
    },
    {
      id: 'convert',
      name: 'Konversi Format',
      description: 'Ubah JPG, PNG, WebP',
      icon: 'convert',
      path: '/convert',
      available: true
    }
  ];

  function getIconPath(icon: string): string {
    const icons: Record<string, string> = {
      compress: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z M9 12h6M9 15h6',
      'file-pdf': 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z M9 12h6M9 16h6',
      merge: 'M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2 M9 14h6',
      resize: 'M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4',
      crop: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
      convert: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4'
    };
    return icons[icon] || icons.compress;
  }
</script>

<div class="max-w-5xl mx-auto px-6 py-6">
  <div class="max-w-3xl mb-6">
    <h1 class="text-4xl md:text-5xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 mb-3 leading-[1.1]">
      Kelola berkas dengan mudah
    </h1>
    <p class="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
      Kompres, ubah format, dan kelola file - semua di browser. Privasi terjamin, tanpa server.
    </p>
  </div>

  <!-- Tools Section with label -->
  <div>
    <div class="flex items-center gap-2 mb-4">
      <span class="relative flex h-2.5 w-2.5">
        <span class="animate-pulse-slow absolute inline-flex h-full w-full rounded-full bg-primary opacity-40"></span>
        <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
      </span>
      <span class="text-xs font-mono uppercase tracking-wider text-gray-500 dark:text-gray-400">Tools Tersedia</span>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      {#each tools as tool, i}
        {#if tool.available}
          <a
            href={tool.path}
            use:link
            class="group relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-lg"
          >
            <div class="flex items-start gap-4">
              <div class="mt-0.5 text-gray-500 dark:text-gray-400 group-hover:text-primary transition-colors duration-300">
                <svg 
                  class="w-6 h-6" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d={getIconPath(tool.icon)} />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1.5 group-hover:text-primary transition-colors duration-300">
                  {tool.name}
                </h3>
                <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {tool.description}
                </p>
              </div>
              <div class="mt-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300">
                <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
                </svg>
              </div>
            </div>
          </a>
        {:else}
          <div 
            class="relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 opacity-40"
          >
            <div class="flex items-start gap-4">
              <div class="mt-0.5 text-gray-500 dark:text-gray-400">
                <svg 
                  class="w-6 h-6" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d={getIconPath(tool.icon)} />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-baseline gap-2 mb-1.5">
                  <h3 class="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {tool.name}
                  </h3>
                  <span class="text-xs font-mono text-gray-500 dark:text-gray-400">Segera</span>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {tool.description}
                </p>
              </div>
            </div>
          </div>
        {/if}
      {/each}
    </div>
  </div>

  <!-- Info Section -->
  <div class="mt-6">
    <div class="flex items-center gap-2.5">
      <svg class="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
      </svg>
      <div>
        <h2 class="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-0.5">Privasi & Keamanan</h2>
        <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          Semua proses dilakukan di browser Anda. File tidak pernah diunggah ke server manapun. 
          Cepat, aman, dan sepenuhnya gratis.
        </p>
      </div>
    </div>
  </div>
</div>