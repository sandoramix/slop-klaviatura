// A plan for learning one song, built from its notes: short phrases (repeats only once), the chords worth
// knowing as shapes, and steps where the help fades until the phrase is played from memory.
// The song must already have hands and fingers (fingerAll).
import { Chord } from 'tonal';
import type { Score } from './score';
import { GROUP, pcName, type Hand } from './util';

/** How much the screen gives away: everything, the written notes only, or nothing. */
export type Help = 'full' | 'notes' | 'memory';
export interface StudyStep {
  key: string; label: string; hands: Hand | 'both'; a: number; b: number;       // a, b: first and last bar, from 0
  help: Help; mode: 'wait' | 'along'; speed: number;
}
export interface Phrase { a: number; b: number; repeats: [number, number][]; steps: StudyStep[] }
export interface Shape { hand: Hand; name: string; keys: number[]; fingers: number[]; times: number }
export interface Study { phrases: Phrase[]; whole: StudyStep[]; shapes: Shape[]; steps: StudyStep[] }
export const PASS = 0.9;               // the share of a step that has to be right
const BARS = 4;

/** Phrases of four bars. A short pickup bar joins the first, a single leftover bar the last. */
function chunks(sc: Score): [number, number][] {
  const m = sc.measures, len = (i: number) => m[i].t1 - m[i].t0, out: [number, number][] = [];
  let a = 0, b = m.length > 1 && len(0) < 0.75 * len(1) ? BARS : BARS - 1;
  while (b < m.length - 2) { out.push([a, b]); a = b + 1; b += BARS; }
  out.push([a, m.length - 1]);
  return out;
}
/** Equal for phrases that are played the same way. */
function print(sc: Score, a: number, b: number): string {
  const t0 = sc.measures[a].t0, t1 = sc.measures[b].t1, unit = (sc.measures[a].t1 - t0) / 48;
  return sc.notes.filter(n => n.t >= t0 - 1e-3 && n.t < t1 - 1e-3).map(n => `${Math.round((n.t - t0) / unit)}:${n.hand}${n.m0}`).sort().join(' ');
}
/** Chords of three keys or more, the most used first: the shapes a hand can learn as one thing. */
function shapesOf(sc: Score): Shape[] {
  const found = new Map<string, Shape>();
  for (const hand of ['L', 'R'] as Hand[]) {
    const ns = sc.notes.filter(n => n.hand === hand);
    for (let i = 0; i < ns.length;) {
      let j = i; while (j < ns.length && ns[j].t - ns[i].t <= GROUP) j++;
      const g = ns.slice(i, j).sort((x, y) => x.m0 - y.m0); i = j;
      if (g.length < 3) continue;
      const keys = g.map(n => n.m0), k = hand + keys.join(), old = found.get(k);
      if (old) { old.times++; continue; }
      const name = Chord.detect(keys.map(pcName))[0]?.replace(/M(?=$|\/)/, '');
      if (name) found.set(k, { hand, name, keys, fingers: g.map(n => n.f), times: 1 });
    }
  }
  return [...found.values()].sort((x, y) => y.times - x.times).slice(0, 6);
}
export const barsLabel = (a: number, b: number) => (a === b ? `Bar ${a + 1}` : `Bars ${a + 1} to ${b + 1}`);

export function studyOf(sc: Score): Study {
  const phrases: Phrase[] = [], seen = new Map<string, Phrase>();
  for (const [a, b] of chunks(sc)) {
    const p = print(sc, a, b), first = seen.get(p);
    if (!p) continue;
    if (first) { first.repeats.push([a, b]); continue; }
    const t0 = sc.measures[a].t0, t1 = sc.measures[b].t1;
    const has = (h: Hand) => sc.notes.some(n => n.hand === h && n.t >= t0 - 1e-3 && n.t < t1 - 1e-3);
    const step = (id: string, label: string, hands: Hand | 'both', help: Help): StudyStep => ({ key: `${a}-${id}`, label, hands, a, b, help, mode: 'wait', speed: 1 });
    const both = has('L') && has('R'), hands: Hand | 'both' = both ? 'both' : has('L') ? 'L' : 'R';
    const phrase: Phrase = {
      a, b, repeats: [], steps: [
        ...(both ? [step('L', 'Left hand', 'L', 'full'), step('R', 'Right hand', 'R', 'full')] : []),
        step('both', both ? 'Together' : 'Play it', hands, 'full'),
        step('notes', 'No key lights', hands, 'notes'),
        step('memory', 'From memory', hands, 'memory'),
      ],
    };
    seen.set(p, phrase); phrases.push(phrase);
  }
  const last = sc.measures.length - 1;
  const whole = [0.6, 0.8, 1].map((speed): StudyStep => ({ key: `all-${speed * 100}`, label: `In time, ${speed * 100}%`, hands: 'both', a: 0, b: last, help: 'notes', mode: 'along', speed }));
  return { phrases, whole, shapes: shapesOf(sc), steps: [...phrases.flatMap(p => p.steps), ...whole] };
}
/** A step's name on the playing screen. */
export const stepName = (s: StudyStep) => `${s.key.startsWith('all-') ? 'Whole piece' : barsLabel(s.a, s.b)}: ${s.label.toLowerCase()}`;
