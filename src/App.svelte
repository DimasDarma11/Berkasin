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

  const routes = {
    '/': HomePage,
    '/compress': CompressPage,
    '/convert': ConvertPage,
    '/resize': ResizePage,
    '/to-pdf': ToPdfPage,
    '/merge-pdf': MergePdfPage,
    '/remove-bg': RemoveBackgroundPage,
    '/about': AboutPage,
  };
</script>

<div class="min-h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 antialiased">
  <!-- Header -->
  <header class="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md shadow-sm">
    <div class="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
      <a href="/" use:link class="flex items-center gap-2.5 group">
        <img 
          src="/logo.svg" 
          alt="Berkasin Logo" 
          class="w-5 h-5 group-hover:scale-110 transition-transform duration-200"
        />
        <span class="text-base font-semibold text-gray-900 dark:text-gray-100 group-hover:text-primary transition-colors duration-200">Berkasin</span>
      </a>
      
      <nav class="flex items-center gap-8">
        <a href="/" use:link class="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-200 relative group">
          Beranda
          <span class="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full"></span>
        </a>
        <a href="/about" use:link class="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-200 relative group">
          Tentang
          <span class="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full"></span>
        </a>
      </nav>
    </div>
  </header>

  <!-- Main Content -->
  <main class="flex-1">
    <Router {routes} />
  </main>

  <!-- Footer -->
  <Footer />
</div>
