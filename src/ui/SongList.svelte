<script lang="ts">
  // The songs of a section: arrangements of one piece fold into one row, and letters at the side jump down the list.
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { letterOf, type Piece } from '../lib/arrange';
  import type { SongInfo } from '../lib/store.svelte';
  import SongRow from './SongRow.svelte';
  interface Group { g: string; name: string; pieces: Piece<SongInfo>[] }
  let { groups, titled, current, onplay }: { groups: Group[]; titled: boolean; current: string; onplay: (id: string) => void } = $props();
  const pieces = $derived(groups.flatMap(x => x.pieces));
  const letters = $derived([...new Set(pieces.map(p => p.letter))]), long = $derived(pieces.length > 20 && letters.length > 3);
  let unfolded = $state<Record<string, boolean>>({});
  let box: HTMLDivElement, head = $state(0);
  // the letters stop under the sticky top of the list, which changes height with the section
  $effect(() => {
    const top = box.closest('section')?.querySelector('header'); if (!top) return;
    const ro = new ResizeObserver(() => (head = top.offsetHeight)); ro.observe(top); return () => ro.disconnect();
  });
  let last = '';
  function jump(l: string | undefined) {
    if (!l || l === last) return; last = l;
    box.querySelector(`[data-letter="${l}"]`)?.scrollIntoView({ block: 'start' });
  }
  /** A finger can slide down the letters. */
  const slide = (e: PointerEvent) => { if (e.buttons) jump(document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-jump]')?.dataset.jump); };
</script>
<div class="songs" bind:this={box} style:--head="{head}px">
  <div class="rows">
    {#each groups as x (x.g)}
      {#if titled}<h2 class="group">{x.name}</h2>{/if}
      {#each x.pieces as p (p.key)}
        <div class="piece" data-letter={p.letter}>
          {#if p.songs.length === 1}<SongRow s={p.songs[0]} current={p.songs[0].id === current} onplay={() => onplay(p.songs[0].id)} />
          {:else}
            {@const open = unfolded[p.key] ?? p.songs.some(s => s.id === current)}
            <button class="plain many" aria-expanded={open} onclick={() => (unfolded[p.key] = !open)}><span class="turn"><ChevronRight size={20} /></span><span class="name">{p.name}</span><span class="small muted">{p.songs.length} versions</span></button>
            {#if open}<div class="versions">{#each p.songs as s (s.id)}<SongRow {s} current={s.id === current} onplay={() => onplay(s.id)} />{/each}</div>{/if}
          {/if}
        </div>
      {/each}
    {/each}
  </div>
  {#if long}
    <nav aria-label="Jump to letter" onpointerdown={e => { last = ''; (e.target as HTMLElement).releasePointerCapture(e.pointerId); slide(e); }} onpointermove={slide}>
      {#each letters as l (l)}<button data-jump={l} aria-label="Jump to {l === '#' ? 'numbers' : letterOf(l)}" onclick={() => { last = ''; jump(l); }}>{l}</button>{/each}
    </nav>
  {/if}
</div>
<style>
  .songs { display: flex; align-items: flex-start; } .rows { flex: 1; min-width: 0; }
  .piece { scroll-margin-top: calc(var(--head) + 8px); }
  .many { width: 100%; justify-content: flex-start; gap: 12px; min-height: 58px; text-align: left; white-space: normal; }
  .turn { display: grid; place-items: center; width: 44px; flex: none; } [aria-expanded=true] .turn { rotate: 90deg; } .name { flex: 1; min-width: 0; line-height: 1.3; }
  .versions { margin-left: 14px; padding-left: 6px; border-left: 2px solid var(--line); }
  nav { position: sticky; top: calc(var(--head) + 4px); display: flex; flex-direction: column; flex: none; width: 22px; margin-right: -8px; max-height: calc(100dvh - var(--head) - 12px); touch-action: none; user-select: none; }
  nav button { flex: 0 1 20px; min-height: 0; padding: 0; border: 0; background: none; font-size: .7rem; line-height: 1; font-weight: 650; color: var(--muted); }
  nav button:hover:not(:disabled) { color: var(--ink); background: var(--pick); }
  @media (max-width: 640px), (max-width: 860px) and (min-height: 481px) { nav { max-height: calc(100dvh - var(--head) - 80px); margin-right: -4px; } }
</style>
