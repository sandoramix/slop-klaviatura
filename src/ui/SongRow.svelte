<script lang="ts">
  // A song in a list: hear it, see how hard it is, open it.
  import Star from '@lucide/svelte/icons/star';
  import { listen } from '../lib/listen.svelte';
  import { songTitle } from '../lib/names.svelte';
  import { href } from '../lib/nav';
  import { levelOf, markSong, openSong, progress, type SongInfo } from '../lib/store.svelte';
  import Level from './Level.svelte';
  import PlayDot from './PlayDot.svelte';
  import Row from './Row.svelte';
  import Stars from './Stars.svelte';
  let { s, current = false, onplay }: { s: SongInfo; current?: boolean; onplay?: () => void } = $props();
  function play() { void listen.toggle(s.id, () => openSong(s.id)); if (listen.key === s.id && (listen.on || listen.loading)) onplay?.(); }
  const fav = $derived(progress.marks[s.id] === 'fav');
  const failed = $derived(listen.key === s.id && listen.error);
</script>
<Row href={href('songs', s.id)} title={songTitle(s.id)} sub={failed || (progress.marks[s.id] === 'hide' ? 'Hidden' : s.credit)} {current}>
  {#snippet after()}<button class={['icon plain star', { fav }]} aria-pressed={fav} aria-label="Favourite: {songTitle(s.id)}" title={fav ? 'Remove from favourites' : 'Add to favourites'} onclick={() => markSong(s.id, 'fav')}><Star size={17} fill={fav ? 'currentColor' : 'none'} /></button>{/snippet}
  {#snippet before()}<PlayDot id={s.id} label={songTitle(s.id)} onclick={play} />{/snippet}
  {#snippet end()}{#if progress.songs[s.id]?.stars}<Stars n={progress.songs[s.id].stars} size={14} />{:else}<Level n={levelOf(s)} />{/if}{/snippet}
</Row>
<style>.star { flex: none; margin-right: 6px; color: var(--muted); } .star.fav { color: var(--go); }</style>