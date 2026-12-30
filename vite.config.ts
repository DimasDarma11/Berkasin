import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Detect if building for Tauri
const isTauriBuild = process.env.TAURI_ENV_PLATFORM !== undefined;

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    svelte(),
    // Only enable PWA for web builds, not for Tauri
    ...(isTauriBuild ? [] : [
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'logo.svg', 'icon-192.png', 'icon-512.png'],
        manifest: {
          name: 'Berkasin - Kompres Foto',
          short_name: 'Berkasin',
          description: 'Kompres foto gratis tanpa upload',
          theme_color: '#3b82f6',
          background_color: '#ffffff',
          display: 'standalone',
          icons: [
            {
              src: 'icon-192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png'
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}']
        }
      })
    ])
  ],
  
  // Tauri expects a fixed port, fail if not available
  server: {
    port: 5173,
    strictPort: true,
  },
  
  // Build configuration for Tauri
  build: {
    // Target modern browsers (Chrome 105+ for Tauri on Windows)
    target: 'chrome105',
    // Don't minify for debug builds
    minify: !process.env.TAURI_DEBUG ? 'esbuild' : false,
    // Produce sourcemaps for debug builds
    sourcemap: !!process.env.TAURI_DEBUG,
  },

  // Use relative base path for Tauri
  base: './',
})
