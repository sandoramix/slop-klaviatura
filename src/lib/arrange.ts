// Song lists: ordered by title, arrangements of one piece kept together, a first letter to jump to.
export interface Titled { id: string; title: string; category?: string }
export interface Piece<T> { key: string; name: string; letter: string; songs: T[] }

// words in brackets or after a comma or dash that only tell one arrangement from another
const EXTRA = /,\s*piano( solo)?\b.*$|\s*[-–]\s*short version|\s+short version\b/gi;
const bare = (t: string) => t.replace(EXTRA, '').replace(/\s*\((?:[^()]|\([^()]*\))*\)\s*/g, ' ').trim() || t;

/** Two songs with the same key are the same piece. For anime the series counts too: many songs share a name. */
export function pieceKey(t: string, category = ''): string {
  const words = bare(t).toLowerCase().replace(/\bn[.°o]\s*(?=\d)/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const mix = words.split(' x ').sort().join(' x ');          // "A x B" and "B x A"
  const series = category === 'Anime' ? (/\(([^,()]+)/.exec(t)?.[1] ?? '').toLowerCase().trim() : '';
  return mix + '|' + series;
}

const sortable = (t: string) => t.replace(/^[^\p{L}\p{N}]+/u, '');
export const byTitle = (a: string, b: string) => sortable(a).localeCompare(sortable(b), undefined, { numeric: true, sensitivity: 'base' });
/** The letter a title is filed under; everything that starts with a number is under "#". */
export function letterOf(t: string): string {
  const c = [...sortable(t)][0] ?? '#'; if (/\p{N}/u.test(c)) return '#';
  const up = c.toUpperCase(), plain = up.normalize('NFD')[0];
  return /[A-Z]/.test(plain) ? plain : up;                    // É is filed with E; Ї and Й stay themselves
}

export function arrange<T extends Titled>(list: T[], shown: (s: T) => string): Piece<T>[] {
  const by = new Map<string, T[]>();
  for (const s of list) { const k = pieceKey(shown(s), s.category), a = by.get(k); if (a) a.push(s); else by.set(k, [s]); }
  return [...by].map(([key, songs]) => {
    songs.sort((a, b) => byTitle(shown(a), shown(b)));
    const series = key.split('|')[1], first = shown(songs[0]);
    const name = songs.length === 1 ? first : bare(first) + (series ? ` (${/\(([^,()]+)/.exec(first)![1].trim()})` : '');
    return { key, name, letter: letterOf(name), songs };
  }).sort((a, b) => byTitle(a.name, b.name));
}
