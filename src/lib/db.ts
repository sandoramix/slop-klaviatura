// Imported songs in IndexedDB, which holds far more than the few megabytes of localStorage. One record per song,
// under its title. Every function rejects when the browser has no IndexedDB or refuses it.
import type { Packed } from './score';

const NAME = 'klaviatura', STORE = 'songs';
let db: Promise<IDBDatabase> | null = null;
const open = () => (db ??= new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => { r.result.createObjectStore(STORE); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
}));

/** Writes and deletes together: all of it happens, or none. */
export async function dbChange(put: Record<string, Packed>, remove: string[] = []): Promise<void> {
  const t = (await open()).transaction(STORE, 'readwrite'), s = t.objectStore(STORE);
  for (const [k, v] of Object.entries(put)) s.put(v, k);
  for (const k of remove) s.delete(k);
  await new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onabort = t.onerror = () => no(t.error); });
}
export async function dbSongs(): Promise<Record<string, Packed>> {
  const s = (await open()).transaction(STORE).objectStore(STORE), keys = s.getAllKeys(), values = s.getAll();
  return new Promise((ok, no) => {
    values.onsuccess = () => ok(Object.fromEntries(keys.result.map((k, i) => [String(k), values.result[i] as Packed])));
    values.onerror = () => no(values.error);
  });
}
