<script lang="ts">
  // What there is to learn in a song, and the steps to learn it, on the song's page.
  import Check from '@lucide/svelte/icons/check';
  import { say, sayPc, tell } from '../lib/names.svelte';
  import { href } from '../lib/nav';
  import type { Score } from '../lib/score';
  import { progress } from '../lib/store.svelte';
  import { barsLabel, studyOf, type StudyStep } from '../lib/study';
  import { plural } from '../lib/util';

  let { id, score }: { id: string; score: Score } = $props();
  const plan = $derived(studyOf(score));
  const done = $derived(new Set(progress.study[id] ?? []));
  const next = $derived(plan.steps.find(s => !done.has(s.key))), passed = $derived(plan.steps.filter(s => done.has(s.key)).length);
  const repeated = $derived(plan.phrases.reduce((n, p) => n + p.repeats.length, 0));
  const link = (s: StudyStep) => href('play', id) + '?step=' + s.key;
</script>

{#snippet chips(steps: StudyStep[])}
  <span class="chips">{#each steps as s (s.key)}<a class={['btn', { done: done.has(s.key), next: s === next }]} href={link(s)}>{#if done.has(s.key)}<Check size={14} strokeWidth={3} aria-label="Passed" />{/if}{s.label}</a>{/each}</span>
{/snippet}

<section>
  <h2>Study plan</h2>
  <p class="muted">{plural(plan.phrases.length, 'phrase')} to learn{repeated ? `; ${repeated} more only repeat them` : ''}. In each one the help goes away step by step. {passed} of {plan.steps.length} steps passed.</p>
  {#if next}<div><a class="btn go" href={link(next)}>{passed ? 'Continue' : 'Start the plan'}</a></div>{/if}

  {#if plan.shapes.length}
    <h3>Chords to know by feel</h3>
    <p class="small muted">Play each one a few times before the phrases. Then your hand takes it as one shape, not three notes.</p>
    <ul>{#each plan.shapes as s (s.hand + s.keys.join())}<li><span class="dot {s.hand}"></span><b>{say(s.name)}</b><span class="small">{s.keys.map(sayPc).join(' ')}</span><span class="small muted num">{tell(s.hand === 'R' ? 'Right' : 'Left')} hand, fingers {s.fingers.join(' ')}, {plural(s.times, 'time')}</span></li>{/each}</ul>
  {/if}

  <h3>Phrases</h3>
  <ul>{#each plan.phrases as p (p.a)}<li class="phrase"><span><b>{barsLabel(p.a, p.b)}</b>{#if p.repeats.length}<br><span class="small muted">again at {p.repeats.map(r => r[0] + 1).join(', ')}</span>{/if}</span>{@render chips(p.steps)}</li>{/each}</ul>

  <h3>Whole piece</h3>
  {@render chips(plan.whole)}
</section>

<style>
  h3 { margin-top: 10px; font-size: 1rem; }
  li { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; padding: 9px 0; border-top: 1px solid var(--line); }
  li b { min-width: 6.5em; }
  .phrase > span:first-child { min-width: 9em; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chips a { min-height: 32px; padding: 3px 10px; font-size: .875rem; gap: 5px; }
  .done { border-color: var(--ok); background: var(--ok-soft); }
  .next { border-color: var(--go); box-shadow: inset 0 0 0 1px var(--go); }
</style>
