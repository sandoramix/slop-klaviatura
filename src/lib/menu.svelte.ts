// The right-click menu (a long press on Android). One for the whole app, drawn by ui/Menu.svelte.
import type { Act } from './quick.svelte';

export const menu = $state<{ at: { x: number; y: number; acts: Act[] } | null }>({ at: null });
/** Opens these actions at the pointer in place of the browser's own menu. */
export function showMenu(e: MouseEvent, acts: Act[]) {
  e.preventDefault(); e.stopPropagation();
  menu.at = { x: e.clientX, y: e.clientY, acts };
}
