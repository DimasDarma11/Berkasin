<script lang="ts">
  import { onMount } from 'svelte';
  
  export let onComplete: () => void;
  
  let progress = 0;
  let count = '000';
  let isOut = false;
  let mounted = false;
  
  const TILES = 20;
  const MIN_DURATION = 2400; // 2.4 detik minimum
  
  function easeOut(t: number): number {
    const u = 1 - Math.max(0, Math.min(1, t));
    return 1 - u * u * u;
  }
  
  function formatCount(p: number): string {
    const n = Math.round(Math.max(0, Math.min(1, p)) * 100);
    return (n < 10 ? '00' : n < 100 ? '0' : '') + n;
  }
  
  onMount(() => {
    mounted = true;
    
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      // Skip animation, complete immediately
      progress = 1;
      count = '100';
      setTimeout(() => {
        onComplete();
      }, 300);
      return;
    }
    
    const startTime = performance.now();
    let rafId: number;
    
    // Check if page is ready
    let pageReady = document.readyState === 'complete';
    
    if (!pageReady) {
      window.addEventListener('load', () => {
        pageReady = true;
      });
    }
    
    const tick = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const t = elapsed / MIN_DURATION;
      
      // Ease progress but hold at 86% until page ready
      const eased = easeOut(Math.min(t, 1));
      const targetProgress = pageReady ? eased : Math.min(eased, 0.86);
      
      progress = targetProgress;
      count = formatCount(progress);
      
      // Complete when both time passed and page ready
      if (elapsed >= MIN_DURATION && pageReady && progress >= 0.99) {
        // Fly mark animation (wait a bit)
        setTimeout(() => {
          isOut = true;
          // Wait for exit animation
          setTimeout(() => {
            onComplete();
          }, 800);
        }, 200);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    
    rafId = requestAnimationFrame(tick);
    
    return () => {
      cancelAnimationFrame(rafId);
    };
  });
</script>

<div 
  class="preloader fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-700"
  style="background-color: hsl(217 91% 60%)"
  class:preloader-out={isOut}
  class:preloader-mounted={mounted}
>
  <!-- Background grid - seperti Tessel -->
  <div class="preloader-grid absolute inset-0 opacity-15" aria-hidden="true">
    <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <pattern id="preloader-grid" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M 4 0 L 0 0 0 4" fill="none" stroke="white" stroke-width="0.3"/>
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#preloader-grid)" />
    </svg>
  </div>
  
  <!-- Glow effect -->
  <div class="preloader-glow absolute inset-0 opacity-20" aria-hidden="true">
    <div class="absolute inset-0 bg-gradient-radial from-white/20 to-transparent"></div>
  </div>
  
  <!-- Tiles bar -->
  <div class="preloader-bar absolute bottom-0 left-0 right-0 h-2 flex" aria-hidden="true">
    {#each Array(TILES) as _, i}
      <div 
        class="preloader-tile flex-1 bg-white/90 origin-bottom"
        style="transform: scaleY({progress > i / TILES ? 1 : 0}); transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) {i * 0.03}s"
      ></div>
    {/each}
  </div>
  
  <!-- Mark (logo tiles) -->
  <div class="preloader-mark absolute" class:preloader-mark-fly={isOut}>
    <svg viewBox="0 0 24 24" width="96" height="96" class="text-white">
      <!-- Tile 1: Top-left square -->
      <rect 
        class="preloader-tile-1" 
        x="2" y="2" width="9" height="9" rx="1.6" 
        fill="currentColor"
        style="transform-origin: center; animation-delay: 0.1s"
      />
      
      <!-- Tile 2: Bottom-left square (semi-transparent) -->
      <rect 
        class="preloader-tile-2"
        x="2" y="13" width="9" height="9" rx="1.6" 
        fill="currentColor" 
        opacity="0.42"
        style="transform-origin: center; animation-delay: 0.2s"
      />
      
      <!-- Tile 3: Bottom-right square -->
      <rect 
        class="preloader-tile-3"
        x="13" y="13" width="9" height="9" rx="1.6" 
        fill="currentColor"
        style="transform-origin: center; animation-delay: 0.3s"
      />
      
      <!-- Tile 4: Top-right diamond -->
      <path 
        class="preloader-tile-4"
        d="M17.5 2.6l4.9 4.9-4.9 4.9-4.9-4.9z" 
        fill="currentColor" 
        opacity="0.75"
        style="transform-origin: 17.5px 7.5px; animation-delay: 0.4s"
      />
    </svg>
  </div>
  
  <!-- Caption -->
  <div class="preloader-caption absolute bottom-20 left-1/2 -translate-x-1/2 text-center">
    <p class="text-white/80 text-xs font-mono uppercase tracking-widest mb-4 animate-pulse">
      Menyiapkan aplikasi
    </p>
    <p class="text-white text-5xl font-bold tabular-nums tracking-tight">
      {count}
    </p>
  </div>
  
  <!-- Screen reader status -->
  <div class="sr-only" role="status" aria-live="polite">
    Loading {count}%
  </div>
</div>

<style>
  .preloader {
    pointer-events: none;
  }
  
  .preloader-out {
    opacity: 0;
    transform: scale(1.05);
  }
  
  .preloader-mark {
    transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .preloader-mark-fly {
    transform: translateY(-50vh) scale(0.3);
    opacity: 0;
  }
  
  /* Tile assembly animation */
  .preloader-mounted .preloader-tile-1,
  .preloader-mounted .preloader-tile-2,
  .preloader-mounted .preloader-tile-3,
  .preloader-mounted .preloader-tile-4 {
    animation: tileAssemble 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  }
  
  @keyframes tileAssemble {
    0% {
      opacity: 0;
      transform: scale(0) rotate(-180deg);
    }
    100% {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }
  }
  
  /* Gradient radial helper */
  .bg-gradient-radial {
    background: radial-gradient(circle at center, var(--tw-gradient-stops));
  }
  
  /* Screen reader only */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
</style>
