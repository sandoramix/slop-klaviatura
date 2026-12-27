<script lang="ts">
  // The sheet on the whole screen, as one long scroll or page by page.
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import X from '@lucide/svelte/icons/x';
  import type { Score } from '../lib/score';
  import { prefs } from '../lib/store.svelte';
  import { clamp } from '../lib/util';
  import Seg from './Seg.svelte';
  import Sheet from './Sheet.svelte';
  let { score, title, onclose }: { score: Score; title: string; onclose: () => void } = $props();
  let el: HTMLDialogElement, page = $state(0), pages = $state(1);
  const paged = $derived(prefs.sheetMode === 'pages');
  $effect(() => { el.showModal(); el.focus(); });
  const turn = (by: number) => (page = clamp(page + by, 0, pages - 1));
  const size = (by: number) => (prefs.sheetZoom = Math.round(clamp(prefs.sheetZoom + by, 0.6, 1.8) * 10) / 10);
  function keys(e: KeyboardEvent) {
    e.stopPropagation();
    if (!paged || (e.key === ' ' && (e.target as HTMLElement).matches('button, input'))) return;   // space presses the button
    const by = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
    if (by) { e.preventDefault(); turn(by); }
  }
  /** A tap on the right half turns forward, on the left half back. */
  const tap = (e: MouseEvent) => { if (paged) turn(e.clientX > innerWidth / 2 ? 1 : -1); };
</script>
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog bind:this={el} tabindex="-1" aria-label="Sheet music of {title}" {onclose} onkeydown={keys}>
  <header>
    <h2>{title}</h2>
    <Seg label="Read as" value={prefs.sheetMode} options={[['scroll', 'Scroll'], ['pages', 'Pages']] as const} onpick={v => { prefs.sheetMode = v; page = 0; }} />
    <span class="zoom"><button class="icon" aria-label="Smaller notes" onclick={() => size(-0.1)}><Minus size={18} /></button><button class="icon" aria-label="Bigger notes" onclick={() => size(0.1)}><Plus size={18} /></button></span>
    <label class="nums small"><input type="checkbox" bind:checked={prefs.sheetNums}> Finger numbers</label>
    <button class="icon plain" aria-label="Close" onclick={() => el.close()}><X size={22} /></button>
  </header>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class={['body', { paged }]} onclick={tap}>
    <div class="paper">{#key prefs.sheetMode}<Sheet {score} fingers={prefs.sheetNums} zoom={prefs.sheetZoom} {paged} bind:page bind:pages />{/key}</div>
  </div>
  {#if paged}<footer><button class="icon" aria-label="Previous page" disabled={page === 0} onclick={() => turn(-1)}><ChevronLeft size={22} /></button><span class="num">Page {page + 1} of {pages}</span><button class="icon" aria-label="Next page" disabled={page >= pages - 1} onclick={() => turn(1)}><ChevronRight size={22} /></button></footer>{/if}
</dialog>
<style>
  dialog { width: 100vw; height: 100dvh; max-width: 100vw; max-height: 100dvh; margin: 0; border: 0; padding: 0; background: var(--bg); color: var(--ink); outline: none; }
  dialog[open] { display: flex; flex-direction: column; }
  header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: calc(8px + env(safe-area-inset-top)) var(--pad) 8px; border-bottom: 1px solid var(--line); }
  h2 { flex: 1; min-width: 8em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .zoom { display: flex; gap: 4px; } .nums { display: flex; align-items: center; gap: 8px; }
  .body { flex: 1; min-height: 0; overflow-y: auto; padding: 12px var(--pad); }
  .body.paged { overflow: hidden; cursor: pointer; }
  .paper { max-width: 1200px; margin: 0 auto; } .paged .paper { height: 100%; }
  footer { display: flex; justify-content: center; align-items: center; gap: 18px; padding: 8px var(--pad) calc(8px + env(safe-area-inset-bottom)); border-top: 1px solid var(--line); }
</style>
