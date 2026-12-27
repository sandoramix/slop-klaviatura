import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseMIDI } from '../src/lib/midi';
import { fingerAll } from '../src/lib/fingering';
import { studyOf } from '../src/lib/study';
import { music } from '../src/lib/score';

describe('study plan', () => {
  const sc = parseMIDI(new Uint8Array(readFileSync('static/songs/korobeiniki.mid'))); fingerAll(sc);
  const plan = studyOf(sc);
  it('covers every bar once, repeats included', () => {
    const bars = plan.phrases.flatMap(p => [[p.a, p.b], ...p.repeats]).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
    expect(bars.sort((x, y) => x - y)).toEqual(sc.measures.map((_, i) => i));
    expect(plan.phrases.some(p => p.repeats.length)).toBe(true);
  });
  it('fades the help in each phrase and ends in time', () => {
    expect(plan.phrases[0].steps.map(s => `${s.hands} ${s.help}`)).toEqual(['L full', 'R full', 'both full', 'both notes', 'both memory']);
    expect(plan.whole.map(s => s.speed)).toEqual([0.6, 0.8, 1]);
    expect(new Set(plan.steps.map(s => s.key)).size).toBe(plan.steps.length);
  });
  it('names the chords', () => expect(plan.shapes.map(s => s.name)).toContain('Dm/F'));
  it('asks one hand only for what that hand has', () => {
    const one = music({ R: 'C4 D4 E4 F4' }); fingerAll(one);
    expect(studyOf(one).phrases[0].steps.map(s => s.hands)).toEqual(['R', 'R', 'R']);
  });
});
