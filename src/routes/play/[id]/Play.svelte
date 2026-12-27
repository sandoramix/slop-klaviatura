<script lang="ts">
  import PlayerView from '#ui/PlayerView.svelte';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { songTitle } from '#lib/names.svelte.ts';
  import { player, type Result } from '#lib/player.svelte.ts';
  import { go, href, leave } from '#lib/nav.ts';
  import { markDone, openSong, passStep, recordRun } from '#lib/store.svelte.ts';
  import { PASS, stepName, studyOf, type Study, type StudyStep } from '#lib/study.ts';
  let { id }: { id: string } = $props();
  let status = $state<'loading' | 'ready' | string>('loading'), study = $state.raw<Study | null>(null), step = $state.raw<StudyStep | null>(null), passed = $state(false);
  const next = $derived(study && step ? study.steps[study.steps.findIndex(s => s.key === step!.key) + 1] : undefined);
  $effect(() => {
    const want = id, key = page.url.searchParams.get('step'); let gone = false; status = 'loading';
    openSong(want).then(sc => {
      if (gone) return;
      player.load(sc, want);
      study = key ? studyOf(sc) : null; step = study?.steps.find(s => s.key === key) ?? null; passed = false;
      player.setMode(step?.mode ?? 'wait');
      if (step) { player.setHands(step.hands, 'show'); player.setRange(step.a, step.b); player.speed = step.speed; player.help = step.help; }
      status = 'ready';
    }, e => { if (!gone) status = e.message; });
    return () => { gone = true; player.unload(); };
  });
  /** The run has to be the step as written: its bars, hands, help and speed, or harder. */
  function counts(s: StudyStep, r: Result) {
    const help = { full: 0, notes: 1, memory: 2 };
    return r.acc >= PASS && r.mode === s.mode && r.speed >= s.speed && player.level === 'full' && player.handPick === s.hands
      && player.rangeA === s.a && player.rangeB === s.b && help[player.help] >= help[s.help];
  }
  function result(r: Result) {
    if (r.mode === 'demo') return;
    recordRun(id, { ...r, timed: r.mode === 'along' }); markDone('song');
    if (step && counts(step, r)) { passed = true; passStep(id, step.key); }
  }
  const toStep = (key: string) => void goto(href('play', id) + '?step=' + key);
</script>
{#snippet after(r: Result)}
  <p>{passed ? (next ? `Step passed. Next is ${stepName(next)}.` : 'That was the last step. You know this piece.') : `${Math.round(r.acc * 100)}% right. ${PASS * 100}% passes this step.`}</p>
  <div class="row">
    {#if passed && next}<button class="go" onclick={() => toStep(next.key)}>Next step</button>{/if}
    <button class={{ go: !passed }} onclick={() => { player.restart(); player.toggle(); }}>Again</button>
    <button class="plain" onclick={() => go('songs', id)}>The plan</button>
  </div>
{/snippet}
{#if status === 'ready'}
  <PlayerView title={step ? `${songTitle(id)} · ${stepName(step)}` : songTitle(id)} onback={() => leave('songs', id)} onresult={result} after={step ? after : undefined} />
{:else}
  <div class="page">{#if status === 'loading'}<p class="muted">Loading…</p>{:else}<h1>This song did not open</h1><p>{status}</p><p><a class="btn" href={href('songs')}>Back to songs</a></p>{/if}</div>
{/if}
