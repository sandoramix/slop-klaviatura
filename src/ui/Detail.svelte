<script lang="ts">
  // The right-hand side of every tab: the piano, what this is, one main button, then the rest.
  import type { Snippet } from 'svelte';
  interface Props { kicker?: string; kickerHref?: string; title: string; text?: string; piano?: Snippet; actions?: Snippet; children?: Snippet }
  let { kicker, kickerHref, title, text, piano, actions, children }: Props = $props();
</script>
<article class="fade">
  {#if piano}<div class="lacquer">{@render piano()}</div>{/if}
  <div class="in">
    <header>
      {#if kicker}<p class="small muted">{#if kickerHref}<a href={kickerHref}>{kicker}</a>{:else}{kicker}{/if}</p>{/if}
      <h1>{title}</h1>{#if text}<p class="muted">{text}</p>{/if}
    </header>
    {#if actions}<div class="row act">{@render actions()}</div>{/if}
    {@render children?.()}
  </div>
</article>
<style>
  .in { padding: 26px var(--pad) 48px; display: grid; gap: 30px; max-width: 860px; } header { display: grid; gap: 8px; } .act { margin: -16px 0 -8px; padding: 8px 0; gap: 10px 18px; }
  /* the main button stays in reach while the rest is read; not where there is little height */
  @media (min-height: 560px) and (min-width: 861px) { .act { position: sticky; top: 0; z-index: 4; background: var(--bg); } }
  .in > :global(section) { display: grid; gap: 10px; align-content: start; }
</style>