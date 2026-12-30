<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  export let originalFile: File;
  export let initialBlob: Blob;
  export let backgroundColor: string = 'transparent';
  export let onUpdate: (blob: Blob) => void = () => {};

  type BrushMode = 'erase' | 'restore' | 'pan';

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D | null = null;
  let containerEl: HTMLDivElement;

  let brushMode: BrushMode = 'erase';
  let brushSize: number = 24;
  let isDrawing = false;
  let isPanning = false;
  let hasEdited = false;

  // Zoom & Pan state
  let zoom: number = 1;
  let panX: number = 0;
  let panY: number = 0;
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 5;

  // Multi-touch pinch state
  let activePointers = new Map<number, { x: number; y: number }>();
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchLastMid = { x: 0, y: 0 };
  let panLastPos = { x: 0, y: 0 };

  let originalImg: HTMLImageElement | null = null;
  let initialImg: HTMLImageElement | null = null;
  let restorePattern: CanvasPattern | null = null;

  let undoStack: ImageData[] = [];
  const MAX_UNDO = 20;

  let lastX = 0;
  let lastY = 0;

  // Cursor preview state (in container coordinates)
  let showCursor = false;
  let cursorX = 0;
  let cursorY = 0;
  let renderedScale = 1;

  let objectUrls: string[] = [];

  function loadImg(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  async function initCanvas() {
    if (!canvas || !initialBlob || !originalFile) return;

    const initialUrl = URL.createObjectURL(initialBlob);
    const originalUrl = URL.createObjectURL(originalFile);
    objectUrls.push(initialUrl, originalUrl);

    const [remImg, origImg] = await Promise.all([
      loadImg(initialUrl),
      loadImg(originalUrl),
    ]);

    initialImg = remImg;
    originalImg = origImg;

    canvas.width = remImg.width;
    canvas.height = remImg.height;

    ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(remImg, 0, 0);

    // Prepare restore pattern scaled to canvas dimensions
    if (origImg.width === canvas.width && origImg.height === canvas.height) {
      restorePattern = ctx.createPattern(origImg, 'no-repeat');
    } else {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      if (tempCtx) {
        tempCtx.drawImage(origImg, 0, 0, canvas.width, canvas.height);
        restorePattern = ctx.createPattern(tempCanvas, 'no-repeat');
      }
    }

    undoStack = [];
    hasEdited = false;
    zoom = 1;
    panX = 0;
    panY = 0;
    updateRenderedScale();
  }

  onMount(() => {
    initCanvas();
  });

  onDestroy(() => {
    objectUrls.forEach((u) => URL.revokeObjectURL(u));
    objectUrls = [];
  });

  function updateRenderedScale() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0) {
      renderedScale = canvas.width / rect.width;
    }
  }

  function clampZoom(z: number): number {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
  }

  function setZoom(nextZoom: number) {
    zoom = clampZoom(Number(nextZoom.toFixed(2)));
    if (zoom === 1) {
      panX = 0;
      panY = 0;
      if (brushMode === 'pan') {
        brushMode = 'erase';
      }
    }
  }

  function resetView() {
    zoom = 1;
    panX = 0;
    panY = 0;
    if (brushMode === 'pan') {
      brushMode = 'erase';
    }
  }

  function getCanvasCoords(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function updateCursor(e: PointerEvent) {
    if (!containerEl || !canvas) return;
    if (brushMode === 'pan' || activePointers.size > 1 || e.pointerType === 'touch') {
      showCursor = false;
      return;
    }
    const containerRect = containerEl.getBoundingClientRect();
    updateRenderedScale();
    cursorX = e.clientX - containerRect.left;
    cursorY = e.clientY - containerRect.top;
    showCursor = true;
  }

  function getEffectiveBrushWidth(): number {
    updateRenderedScale();
    return brushSize * renderedScale;
  }

  function drawStrokeSegment(x1: number, y1: number, x2: number, y2: number) {
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = getEffectiveBrushWidth();

    if (brushMode === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = restorePattern || 'rgba(0,0,0,0)';
    }

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function getPinchMetrics() {
    const pts = Array.from(activePointers.values());
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    return {
      dist: Math.hypot(dx, dy),
      mid: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
    };
  }

  function handlePointerDown(e: PointerEvent) {
    if (!ctx || !canvas) return;
    e.preventDefault();
    containerEl?.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Switch to pinch-zoom/pan when 2 fingers are down
    if (activePointers.size === 2) {
      if (isDrawing) {
        // Revert the accidental 1-finger tap before second finger landed
        if (undoStack.length > 0) {
          const prev = undoStack[undoStack.length - 1];
          undoStack = undoStack.slice(0, -1);
          ctx.putImageData(prev, 0, 0);
        }
        isDrawing = false;
      }
      isPanning = false;
      showCursor = false;
      const { dist, mid } = getPinchMetrics();
      pinchStartDist = dist;
      pinchStartZoom = zoom;
      pinchLastMid = mid;
      return;
    }

    if (activePointers.size > 2) return;

    if (brushMode === 'pan') {
      isPanning = true;
      panLastPos = { x: e.clientX, y: e.clientY };
      return;
    }

    // Save snapshot for undo
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStack = [...undoStack.slice(-(MAX_UNDO - 1)), snapshot];

    const { x, y } = getCanvasCoords(e);
    lastX = x;
    lastY = y;
    isDrawing = true;
    hasEdited = true;

    updateCursor(e);
    drawStrokeSegment(x, y, x + 0.01, y + 0.01);
  }

  function handlePointerMove(e: PointerEvent) {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // 2-finger pinch-zoom + pan
    if (activePointers.size === 2) {
      e.preventDefault();
      const { dist, mid } = getPinchMetrics();
      if (pinchStartDist > 0) {
        setZoom(pinchStartZoom * (dist / pinchStartDist));
      }
      panX += mid.x - pinchLastMid.x;
      panY += mid.y - pinchLastMid.y;
      pinchLastMid = mid;
      return;
    }

    if (isPanning) {
      e.preventDefault();
      panX += e.clientX - panLastPos.x;
      panY += e.clientY - panLastPos.y;
      panLastPos = { x: e.clientX, y: e.clientY };
      return;
    }

    updateCursor(e);
    if (!isDrawing || !ctx) return;
    e.preventDefault();

    const { x, y } = getCanvasCoords(e);
    drawStrokeSegment(lastX, lastY, x, y);
    lastX = x;
    lastY = y;
  }

  async function emitUpdatedBlob() {
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/png', 1.0);
    });
    if (blob) {
      onUpdate(blob);
    }
  }

  async function handlePointerUp(e: PointerEvent) {
    activePointers.delete(e.pointerId);
    if (containerEl && containerEl.hasPointerCapture(e.pointerId)) {
      containerEl.releasePointerCapture(e.pointerId);
    }

    if (isPanning) {
      isPanning = false;
      return;
    }

    if (!isDrawing) return;
    isDrawing = false;
    await emitUpdatedBlob();
  }

  async function handleUndo() {
    if (!ctx || undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    undoStack = undoStack.slice(0, -1);
    ctx.putImageData(prev, 0, 0);
    hasEdited = undoStack.length > 0;
    await emitUpdatedBlob();
  }

  async function handleReset() {
    if (!ctx || !initialImg) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(initialImg, 0, 0);
    undoStack = [];
    hasEdited = false;
    await emitUpdatedBlob();
  }
</script>

<div class="space-y-2">
  <!-- Brush & Zoom Toolbar -->
  <div class="flex flex-col gap-2 p-2.5 rounded-lg border border-border bg-card">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <!-- Mode buttons -->
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          on:click={() => (brushMode = 'erase')}
          class="px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 {brushMode === 'erase'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted/60 text-muted-foreground hover:text-foreground'}"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 19H11M7.5 19l-4-4a2 2 0 010-2.83l8.5-8.5a2 2 0 012.83 0l4 4a2 2 0 010 2.83L11.5 18a2 2 0 01-1.41.59H7.5z" />
          </svg>
          Hapus
        </button>
        <button
          type="button"
          on:click={() => (brushMode = 'restore')}
          class="px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 {brushMode === 'restore'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted/60 text-muted-foreground hover:text-foreground'}"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
          Pulihkan
        </button>
        <button
          type="button"
          on:click={() => (brushMode = 'pan')}
          class="px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 {brushMode === 'pan'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted/60 text-muted-foreground hover:text-foreground'}"
          title="Geser posisi gambar"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
          </svg>
          Geser
        </button>
      </div>

      <!-- Undo / Reset -->
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          on:click={handleUndo}
          disabled={undoStack.length === 0}
          class="px-2.5 py-1.5 rounded-md text-xs font-medium border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Undo
        </button>
        <button
          type="button"
          on:click={handleReset}
          disabled={!hasEdited}
          class="px-2.5 py-1.5 rounded-md text-xs font-medium border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Reset
        </button>
      </div>
    </div>

    <!-- Brush Size & Zoom Controls -->
    <div class="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-border/60">
      <div class="flex items-center gap-2 flex-1 min-w-[140px]">
        <span class="text-xs text-muted-foreground whitespace-nowrap">Kuas:</span>
        <input
          type="range"
          min="6"
          max="72"
          bind:value={brushSize}
          aria-label="Ukuran kuas"
          class="w-full accent-primary cursor-pointer"
        />
        <span class="text-xs text-muted-foreground w-7 text-right tabular-nums">{brushSize}</span>
      </div>

      <div class="flex items-center gap-1">
        <button
          type="button"
          on:click={() => setZoom(zoom - 0.5)}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Perkecil"
          class="w-7 h-7 rounded border border-border text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          -
        </button>
        <button
          type="button"
          on:click={resetView}
          class="px-2 h-7 rounded border border-border text-xs font-medium tabular-nums hover:bg-muted transition-colors"
          title="Reset zoom"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          on:click={() => setZoom(zoom + 0.5)}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Perbesar"
          class="w-7 h-7 rounded border border-border text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          +
        </button>
      </div>
    </div>
  </div>

  <!-- Interactive Canvas Preview (responsive height for portrait & mobile) -->
  <div
    bind:this={containerEl}
    class="h-[52vh] min-h-[300px] max-h-[520px] border-2 border-border rounded-lg overflow-hidden relative flex items-center justify-center select-none"
    style="touch-action: none; background-color: {backgroundColor === 'transparent' ? 'transparent' : backgroundColor}; {backgroundColor === 'transparent' ? 'background-image: repeating-linear-gradient(45deg, #f9fafb 0, #f9fafb 10px, #f3f4f6 10px, #f3f4f6 20px);' : ''}; cursor: {brushMode === 'pan' ? (isPanning ? 'grabbing' : 'grab') : 'none'};"
    on:pointerdown={handlePointerDown}
    on:pointermove={handlePointerMove}
    on:pointerup={handlePointerUp}
    on:pointercancel={handlePointerUp}
    on:pointerleave={() => (showCursor = false)}
  >
    <canvas
      bind:this={canvas}
      style="max-width: 100%; max-height: 100%; width: auto; height: auto; transform: translate({panX}px, {panY}px) scale({zoom}); transform-origin: center center;"
    ></canvas>

    {#if showCursor && brushMode !== 'pan'}
      <div
        class="pointer-events-none absolute rounded-full border-2 shadow-sm -translate-x-1/2 -translate-y-1/2"
        style="left: {cursorX}px; top: {cursorY}px; width: {brushSize}px; height: {brushSize}px; border-color: {brushMode === 'erase' ? '#ef4444' : '#22c55e'}; background-color: {brushMode === 'erase' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)'};"
      ></div>
    {/if}
  </div>
</div>
