<script lang="ts">
  import Router from 'svelte-spa-router';
  import { link } from 'svelte-spa-router';
  import Footer from './lib/components/Footer.svelte';
  
  import HomePage from './pages/HomePage.svelte';
  import CompressPage from './pages/CompressPage.svelte';
  import ConvertPage from './pages/ConvertPage.svelte';
  import ResizePage from './pages/ResizePage.svelte';
  import ToPdfPage from './pages/ToPdfPage.svelte';
  import MergePdfPage from './pages/MergePdfPage.svelte';
  import RemoveBackgroundPage from './pages/RemoveBackgroundPage.svelte';
  import AboutPage from './pages/AboutPage.svelte';
  import BenchmarkPage from './pages/BenchmarkPage.svelte';

  const routes = {
    '/': HomePage,
    '/compress': CompressPage,
    '/convert': ConvertPage,
    '/resize': ResizePage,
    '/to-pdf': ToPdfPage,
    '/merge-pdf': MergePdfPage,
    '/remove-bg': RemoveBackgroundPage,
    '/about': AboutPage,
    '/benchmark': BenchmarkPage,
  };
</script>

<div class="min-h-screen flex flex-col bg-background text-foreground antialiased">
  <!-- Header -->
  <header class="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
    <div class="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
      <a href="/" use:link class="flex items-center gap-2.5 group">
        <img 
          src="/logo.svg" 
          alt="Berkasin Logo" 
          class="w-5 h-5 group-hover:scale-110 transition-transform duration-200"
        />
        <span class="text-base font-semibold text-foreground group-hover:text-primary transition-colors duration-200">Berkasin</span>
      </a>
      
      <nav class="flex items-center gap-8">
        <a href="/" use:link class="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
          Beranda
        </a>
        <a href="/about" use:link class="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
          Tentang
        </a>
      </nav>
    </div>
  </header>

  <!-- Main Content with Router -->
  <main class="flex-1">
    <Router {routes} />
  </main>

  <!-- Footer -->
  <Footer />
</div>
