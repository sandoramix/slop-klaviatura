<script lang="ts">
  // The frame every tab shares: a list on the left, the chosen item on the right. Phones show one at a time.
  import type { Snippet } from 'svelte';
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import Settings from '@lucide/svelte/icons/settings';
  import { onMount } from 'svelte';
  import { page as route } from '$app/state';
  import { href } from '../lib/nav';
  import { prefs } from '../lib/store.svelte';
  import { clamp } from '../lib/util';
  import InputButton from './InputButton.svelte';
  interface Props { title: string; sub?: string; page: string; open: boolean; tools?: Snippet; list: Snippet; children: Snippet }
  let { title, sub = '', page, open, tools, list, children }: Props = $props();
  let side: HTMLElement, pane: HTMLElement;
  onMount(() => side.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest' }));
  $effect(() => { void route.params.id; pane.scrollTop = 0; });                 // something else was opened: show it from its top
  // the line between the list and the chosen item can be dragged; a double click puts it back
  let dragging = $state(false);
  const size = (w: number) => { prefs.listWidth = Math.round(clamp(w, 240, Math.max(240, Math.min(600, innerWidth * 0.5)))); };
  const width = () => side.offsetWidth;
  function arrows(e: KeyboardEvent) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); e.stopPropagation(); size(width() + (e.key === 'ArrowLeft' ? -20 : 20)); }
</script>
<div class={['split', { open }]} style:--list={prefs.listWidth ? `min(${prefs.listWidth}px, 50vw)` : null}>
  <section class="list" bind:this={side} aria-label={title}>
    <header>
      <div class="top"><h1>{title}</h1><span class="phone"><InputButton /><a class="btn icon plain" href={href('settings')} aria-label="Settings"><Settings size={20} /></a></span></div>
      {#if sub}<p class="muted small">{sub}</p>{/if}
      {@render tools?.()}
    </header>
    {@render list()}
  </section>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div class={['grip', { dragging }]} role="separator" aria-orientation="vertical" aria-label="Width of the list" tabindex="0" title="Drag to resize, double-click to reset"
    onpointerdown={e => { if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); dragging = true; }}
    onpointermove={e => { if (dragging) size(e.clientX - side.getBoundingClientRect().left); }}
    onlostpointercapture={() => (dragging = false)} ondblclick={() => (prefs.listWidth = 0)} onkeydown={arrows}></div>
  <div class="detail" bind:this={pane}>
    <a class="back btn plain" href={href(page)}><ArrowLeft size={20} /> {title}</a>
    {@render children()}
  </div>
</div>
<style>
  .split { position: relative; display: grid; grid-template-columns: var(--list, clamp(320px, 30vw, 400px)) minmax(0, 1fr); height: 100dvh; }
  .grip { position: absolute; top: 0; bottom: 0; left: calc(var(--list, clamp(320px, 30vw, 400px)) - 4px); width: 8px; z-index: 5; cursor: col-resize; touch-action: none; }
  .grip:hover, .grip.dragging, .grip:focus-visible { background: linear-gradient(90deg, transparent 2px, var(--mark) 2px 6px, transparent 6px); outline: none; }
  .list { --under: var(--surface); background: var(--under); overflow-y: auto; border-right: 1px solid var(--line); padding: 0 12px 24px; }
  header { position: sticky; top: 0; z-index: 3; background: var(--under); border-bottom: 1px solid var(--line); margin: 0 -12px 8px; padding: 22px 24px 14px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; } header :global(.seg) { justify-self: start; } h1 { font-size: 1.5rem; }
  .top { display: flex; align-items: center; justify-content: space-between; min-height: 40px; } .phone { display: none; }
  .detail { overflow-y: auto; } .back { display: none; }
  @media (max-width: 1000px) { .split { grid-template-columns: var(--list, 280px) minmax(0, 1fr); } .grip { left: calc(var(--list, 280px) - 4px); } header :global(.seg button) { padding-inline: 8px; } }
  @media (max-height: 480px) { header { padding-top: 10px; } }
  @media (max-width: 640px), (max-width: 860px) and (min-height: 481px) {
    .split { display: block; height: auto; } .grip { display: none; } .list { --under: var(--bg); border: 0; overflow: visible; padding: 0 6px 12px; } .detail { display: none; min-height: 100dvh; padding-bottom: 80px; }
    header { margin-inline: -6px; padding: calc(10px + env(safe-area-inset-top)) 16px 12px; } .phone { display: flex; gap: 4px; }
    .open .list { display: none; } .open .detail { display: block; } .back { display: flex; justify-content: flex-start; padding: calc(8px + env(safe-area-inset-top)) 14px 8px; }
  }
</style>