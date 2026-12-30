<script lang="ts">
  import { link } from 'svelte-spa-router';
</script>

<div>
  <!-- Header Section -->
  <div>
    <div class="max-w-5xl mx-auto px-6 py-6">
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
      <div>
        <h1 class="text-2xl font-semibold tracking-tight text-foreground mb-1.5">
          Tentang Berkasin
        </h1>
        <p class="text-sm text-muted-foreground mb-2">
          Kelola berkas dengan mudah, cepat, dan aman
        </p>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="max-w-5xl mx-auto px-6 py-2">
    <div class="max-w-3xl space-y-6">
      <!-- About -->
      <div class="space-y-2">
        <h2 class="text-lg font-semibold text-foreground">Apa itu Berkasin?</h2>
        <p class="text-sm text-muted-foreground leading-relaxed">
          Berkasin adalah aplikasi web untuk mengelola file dan dokumen Anda. 
          Semua proses dilakukan langsung di browser — cepat, aman, dan tanpa perlu upload file ke server manapun.
        </p>
      </div>

      <!-- Features -->
      <div class="space-y-2">
        <h2 class="text-lg font-semibold text-foreground">Fitur Tersedia</h2>
        <div class="grid gap-3">
          <div class="flex items-start gap-3 p-3 border border-border rounded-lg bg-card">
            <svg class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            <div>
              <div class="text-sm font-medium text-foreground">Kompres Foto</div>
              <div class="text-xs text-muted-foreground">Perkecil ukuran file tanpa kehilangan kualitas visual</div>
            </div>
          </div>

          <div class="flex items-start gap-3 p-3 border border-border rounded-lg bg-card">
            <svg class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            <div>
              <div class="text-sm font-medium text-foreground">Konversi Format</div>
              <div class="text-xs text-muted-foreground">Ubah format gambar: JPG, PNG, WebP, GIF, BMP, SVG, HEIC</div>
            </div>
          </div>

          <div class="flex items-start gap-3 p-3 border border-border rounded-lg bg-card">
            <svg class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            <div>
              <div class="text-sm font-medium text-foreground">Ubah Ukuran</div>
              <div class="text-xs text-muted-foreground">Resize foto dengan preset (Instagram, YouTube, dll) atau custom</div>
            </div>
          </div>

          <div class="flex items-start gap-3 p-3 border border-border rounded-lg bg-card">
            <svg class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            <div>
              <div class="text-sm font-medium text-foreground">Foto ke PDF</div>
              <div class="text-xs text-muted-foreground">Gabungkan beberapa foto menjadi satu file PDF</div>
            </div>
          </div>

          <div class="flex items-start gap-3 p-3 border border-border rounded-lg bg-card">
            <svg class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            <div>
              <div class="text-sm font-medium text-foreground">Gabung PDF</div>
              <div class="text-xs text-muted-foreground">Satukan beberapa file PDF menjadi satu dokumen</div>
            </div>
          </div>

          <div class="flex items-start gap-3 p-3 border border-border rounded-lg bg-card">
            <svg class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            <div>
              <div class="text-sm font-medium text-foreground">Hapus Background</div>
              <div class="text-xs text-muted-foreground">Hapus background foto dengan AI, sempurna untuk foto formal</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Privacy -->
      <div class="space-y-2">
        <h2 class="text-lg font-semibold text-foreground">Privasi & Keamanan</h2>
        <div class="p-4 border border-border rounded-lg bg-card">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
            </svg>
            <div class="space-y-2">
              <p class="text-sm text-muted-foreground leading-relaxed">
                Semua proses dilakukan langsung di browser Anda. File tidak pernah diunggah ke server manapun. 
                Data Anda tetap privat dan aman.
              </p>
              <ul class="space-y-1 text-sm text-muted-foreground">
                <li class="flex items-center gap-2">
                  <span class="w-1 h-1 rounded-full bg-primary"></span>
                  Tidak ada upload ke server
                </li>
                <li class="flex items-center gap-2">
                  <span class="w-1 h-1 rounded-full bg-primary"></span>
                  Tidak ada tracking atau analytics
                </li>
                <li class="flex items-center gap-2">
                  <span class="w-1 h-1 rounded-full bg-primary"></span>
                  Open source dan transparan
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Technology -->
      <div class="space-y-2">
        <h2 class="text-lg font-semibold text-foreground">Teknologi</h2>
        <p class="text-sm text-muted-foreground leading-relaxed">
          Berkasin dibangun dengan teknologi web modern:
        </p>
        <div class="flex flex-wrap gap-2">
          <span class="px-2.5 py-1 bg-card border border-border rounded text-xs font-medium text-foreground">Svelte</span>
          <span class="px-2.5 py-1 bg-card border border-border rounded text-xs font-medium text-foreground">TypeScript</span>
          <span class="px-2.5 py-1 bg-card border border-border rounded text-xs font-medium text-foreground">Vite</span>
          <span class="px-2.5 py-1 bg-card border border-border rounded text-xs font-medium text-foreground">Tailwind CSS</span>
          <span class="px-2.5 py-1 bg-card border border-border rounded text-xs font-medium text-foreground">Canvas API</span>
          <span class="px-2.5 py-1 bg-card border border-border rounded text-xs font-medium text-foreground">PDF-lib</span>
          <span class="px-2.5 py-1 bg-card border border-border rounded text-xs font-medium text-foreground">TensorFlow.js</span>
        </div>
      </div>

      <!-- Credits -->
      <div class="space-y-2">
        <h2 class="text-lg font-semibold text-foreground">Dibuat oleh</h2>
        
        <!-- Personal -->
        <div class="p-4 border border-border rounded-lg bg-card">
          <div class="flex items-center justify-between mb-3">
            <div>
              <div class="text-sm font-medium text-foreground">Dimas Darma & Tirta Eka</div>
              <div class="text-xs text-muted-foreground">Developers</div>
            </div>
          </div>
          <p class="text-xs text-muted-foreground leading-relaxed">
            Berkasin dikembangkan oleh Dimas Darma dan Tirta Eka sebagai solusi praktis untuk mengelola file dan dokumen secara privat dan aman.
          </p>
        </div>

        <!-- Company -->
        <div class="p-4 border border-border rounded-lg bg-card">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-sm font-medium text-foreground">ArvoCloud</div>
              <div class="text-xs text-muted-foreground">Gratis, sempurna, berkarakteristik</div>
            </div>
            <a 
              href="https://arvocloud.net" 
              target="_blank" 
              rel="noopener noreferrer"
              class="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
            >
              arvocloud.net →
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
