<script lang="ts">
  import { onMount } from 'svelte';
  import { saveLastTarget, getLastTarget } from '../utils/storage';

  // Props
  export let onTargetChange: (targetKB: number) => void;

  // Quick options
  const quickOptions = [100, 200, 500];

  // State
  let selectedTarget: number = 200; // Default
  let customValue: string = '';
  let isCustom: boolean = false;

  onMount(() => {
    // Load last target from localStorage
    const lastTarget = getLastTarget();
    if (lastTarget !== null) {
      selectTarget(lastTarget);
    } else {
      // Notify parent with default
      onTargetChange(selectedTarget);
    }
  });

  function selectQuickOption(value: number) {
    isCustom = false;
    customValue = '';
    selectTarget(value);
  }

  function handleCustomInput() {
    const value = parseInt(customValue, 10);
    
    if (!isNaN(value) && value > 0) {
      isCustom = true;
      selectTarget(value);
    }
  }

  function selectTarget(value: number) {
    selectedTarget = value;
    saveLastTarget(value);
    onTargetChange(value);
  }
</script>

<div class="space-y-4">
  <!-- Quick options -->
  <div class="flex flex-wrap gap-2">
    {#each quickOptions as option}
      <button
        type="button"
        class="px-4 py-2 rounded-lg border font-medium text-sm transition-all
          {!isCustom && selectedTarget === option
            ? 'border-transparent bg-primary text-primary-foreground'
            : 'border-border text-foreground hover:bg-muted'}"
        on:click={() => selectQuickOption(option)}
      >
        {option} KB
      </button>
    {/each}
  </div>

  <!-- Custom input -->
  <div class="flex items-center gap-2">
    <span class="text-sm text-muted-foreground">atau</span>
    <input
      type="number"
      min="1"
      placeholder="Isi sendiri"
      bind:value={customValue}
      on:input={handleCustomInput}
      class="flex-1 h-10 px-3 border rounded-lg transition-all bg-background text-foreground placeholder-muted-foreground text-sm
        {isCustom ? 'border-primary' : 'border-border'}
        focus:outline-none focus:border-primary"
    />
    <span class="text-sm text-muted-foreground">KB</span>
  </div>

  {#if selectedTarget}
    <div class="bg-muted/50 rounded-lg p-3 border border-border">
      <p class="text-xs text-muted-foreground">
        Target: <span class="font-medium text-foreground">{selectedTarget} KB</span>
        <span class="text-muted-foreground">({selectedTarget * 1000} byte)</span>
      </p>
    </div>
  {/if}
</div>
