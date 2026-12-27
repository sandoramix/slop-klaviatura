<script lang="ts">
  import Play from '@lucide/svelte/icons/play';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';
  import Star from '@lucide/svelte/icons/star';
  import Trash from '@lucide/svelte/icons/trash-2';
  import { unitsWith } from '../../lib/catalog';
  import { describeMove, planHand, type Move } from '../../lib/hands';
  import { sayNote, songTitle } from '../../lib/names.svelte';
  import { href } from '../../lib/nav';
  import { limitsOf } from '../../lib/playable';
  import { barAt, type Score } from '../../lib/score';
  import { levelOf, levelWord, markSong, openSong, prefs, progress, songInfo } from '../../lib/store.svelte';
  import { fmtTime, plural } from '../../lib/util';
  import Detail from '../Detail.svelte';
  import Limits from '../Limits.svelte';
  import Links from '../Links.svelte';
  import Preview from '../Preview.svelte';
  import Seg from '../Seg.svelte';
  import Sheet from '../Sheet.svelte';
  import SheetFull from '../SheetFull.svelte';
  import Maximize from '@lucide/svelte/icons/maximize';
  import Stars from '../Stars.svelte';
  import StudyPlan from '../StudyPlan.svelte';
  let { id, onremove }: { id: string; onremove?: () => void } = $props();
  let score = $state.raw<Score | null>(null), error = $state(''), full = $state(false);
  const info = $derived(songInfo(id)), log = $derived(progress.songs[id]), units = $derived(unitsWith('songs', id)), mark = $derived(progress.marks[id]);
  $effect(() => { const want = id; let gone = false; score = null; error = ''; full = false; openSong(want).then(s => { if (!gone) score = s; }, e => { if (!gone) error = e.message; }); return () => { gone = true; }; });
  const plans = $derived(score && { L: planHand(score, 'L'), R: planHand(score, 'R') });
  // each different movement once, hardest first
  const moves = $derived.by(() => {
    const seen = new Map<string, Move>(); if (!plans) return [];
    for (const h of ['R', 'L'] as const) for (const m of plans[h].moves) { const k = h + m.from.midi + m.from.f + m.to.midi + m.to.f, o = seen.get(k); if (!o || m.hard > o.hard) seen.set(k, m); }
    return [...seen.values()].sort((a, b) => b.hard - a.hard);
  });
  const facts = $derived(info ? [levelWord(levelOf(info)), fmtTime(info.sec), plural(info.notes, 'note')].join(', ') : '');
</script>
<Detail kicker={info?.credit} title={songTitle(id)} text={facts}>
  {#snippet piano()}{#if score}
    <div class="row as"><Seg label="Show the song as" value={prefs.preview} options={[['piano', 'Piano'], ['sheet', 'Sheet music']] as const} onpick={v => (prefs.preview = v)} />
      {#if prefs.preview === 'sheet'}<label class="row small"><input type="checkbox" bind:checked={prefs.sheetNums}> Finger numbers</label>{/if}<button class="wide" onclick={() => (full = true)}><Maximize size={18} /> Full screen sheet</button></div>
    {#key score}{#if prefs.preview === 'piano'}<Preview {score} {id} />{:else}<div class="paper"><Sheet {score} fingers={prefs.sheetNums} /></div>{/if}{/key}
  {:else}<div class="wait">{error || 'Loading…'}</div>{/if}{/snippet}
  {#snippet actions()}<a class="btn go big" href={href('play', id)}><Play size={18} fill="currentColor" /> Practise this song</a>{#if log?.plays}<span class="row"><Stars n={log.stars} /><span class="small muted">{plural(log.plays, 'run')}{log.best ? `, best ${Math.round(log.best * 100)}%` : ''}</span></span>{/if}
    <button class="plain" aria-pressed={mark === 'fav'} onclick={() => markSong(id, 'fav')}><Star size={18} fill={mark === 'fav' ? 'currentColor' : 'none'} /> {mark === 'fav' ? 'In favourites' : 'Favourite'}</button>
    <button class="plain" onclick={() => markSong(id, 'hide')}>{#if mark === 'hide'}<Eye size={18} /> Show in lists again{:else}<EyeOff size={18} /> Hide from lists{/if}</button>
    {#if onremove}<button class="plain" onclick={onremove}><Trash size={18} /> Remove</button>{/if}{/snippet}
  {#if score}{#key score}<StudyPlan {id} {score} />{/key}{/if}
  {#if score}<section><h2>Hand moves to learn</h2>
    {#if moves.length}<ul>{#each moves.slice(0, 5) as m, i (i)}<li><span class="dot {m.hand}"></span><span>{describeMove(m)}</span><span class="small muted">{m.hand === 'R' ? 'Right' : 'Left'} hand, bar {barAt(score, m.t) + 1}: {sayNote(m.from.midi)} with {m.from.f}, then {sayNote(m.to.midi)} with {m.to.f}</span></li>{/each}</ul>
      {#if moves.length > 5}<p class="small muted">And {moves.length - 5} more. Open Moves while practising to loop any of them.</p>{/if}
    {:else}<p class="muted">Both hands stay in one place. A good piece to start with.</p>{/if}</section>{/if}
  {#if score && plans}<Limits {score} limits={limitsOf(score, plans)} />{/if}
  {#if units.length}<Links {units} />{/if}
  {#if info?.url}<p class="small muted">Score: {info.by}. {info.license}. <a href={info.url} target="_blank" rel="noopener">Source</a></p>{/if}
</Detail>
{#if full && score}<SheetFull {score} title={songTitle(id)} onclose={() => (full = false)} />{/if}
<style>.wide { margin-left: auto; } .as { padding: 12px var(--pad) 0; } .paper { padding: 12px var(--pad) 16px; } .wait { height: 260px; display: grid; place-items: center; color: var(--muted); padding: 20px; } li { display: grid; grid-template-columns: auto 12em 1fr; gap: 12px; align-items: center; padding: 9px 0; border-top: 1px solid var(--line); } @media (max-width: 560px) { li { grid-template-columns: auto 1fr; } li .small { grid-column: 2; margin-top: -8px; } }</style>