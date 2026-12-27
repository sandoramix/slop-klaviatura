<script lang="ts">
  // The right-click menu. A popover, so a click elsewhere or Escape closes it.
  import { tick } from 'svelte';
  import { menu } from '../lib/menu.svelte';
  import type { Act } from '../lib/quick.svelte';
  let el: HTMLDivElement, x = $state(0), y = $state(0);
  $effect(() => {
    const at = menu.at; if (!at) { if (el.matches(':popover-open')) el.hidePopover(); return; }
    if (!el.matches(':popover-open')) el.showPopover();
    x = at.x; y = at.y;
    void tick().then(() => {                              // kept inside the window
      x = Math.max(8, Math.min(at.x, innerWidth - el.offsetWidth - 8)); y = Math.max(8, Math.min(at.y, innerHeight - el.offsetHeight - 8));
      el.querySelector('button')?.focus({ preventScroll: true });
    });
  });
  const close = () => { menu.at = null; };
  function run(a: Act) { close(); a.run(); }
  function keys(e: KeyboardEvent) {
    e.stopPropagation();                                   // the page's own keys wait while the menu is open
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); const all = [...el.querySelectorAll('button')], i = all.indexOf(document.activeElement as HTMLButtonElement);
    all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus();
  }
</script>
<svelte:window onresize={close} onpopstate={close} />
<div popover="auto" role="menu" tabindex="-1" bind:this={el} style:left="{x}px" style:top="{y}px" ontoggle={e => { if (e.newState === 'closed') close(); }} onkeydown={keys} oncontextmenu={e => e.preventDefault()}>
  {#each menu.at?.acts ?? [] as a (a.id)}<button role="menuitem" onclick={() => run(a)}><span>{a.name}</span>{#if a.on}<b>On</b>{/if}{#if a.key}<kbd>{a.key}</kbd>{/if}</button>{/each}
</div>
<style>
  div { position: fixed; margin: 0; inset: auto; min-width: 220px; max-width: min(320px, calc(100vw - 16px)); max-height: calc(100dvh - 16px); overflow-y: auto; padding: 5px; background: var(--raise); color: var(--ink); border: 1px solid var(--edge); border-radius: 12px; box-shadow: var(--shadow); }
  button { display: flex; width: 100%; justify-content: flex-start; gap: 12px; border: 0; background: none; font-weight: 500; min-height: 36px; padding: 6px 10px; }
  button:hover:not(:disabled), button:focus-visible { background: var(--pick); outline: none; }
  span { flex: 1; text-align: left; overflow: hidden; text-overflow: ellipsis; } b { color: var(--ok); font-size: .875rem; }
</style>
