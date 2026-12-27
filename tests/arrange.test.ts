import { describe, expect, it } from 'vitest';
import { arrange, letterOf, pieceKey } from '../src/lib/arrange';

const songs = (titles: string[], category = '') => titles.map(title => ({ id: title, title, category }));
const run = (titles: string[], category = '') => arrange(songs(titles, category), s => s.title);

describe('song lists', () => {
  it('keeps arrangements of one piece together', () => {
    const [p, ...rest] = run(['Love Story X Golden Brown (arr. Deggo)', 'Golden Brown X Love Story, Piano Solo (Bhaswan M. Pradhan)', 'Golden Brown x Love Story (Anirudh Das)']);
    expect(rest).toEqual([]); expect(p.songs.length).toBe(3); expect(p.name).toBe('Golden Brown x Love Story');
    expect(pieceKey('Idea n.10')).toBe(pieceKey('Idea 10 (Gibran Alcocer)'));
  });
  it('does not join anime songs of different series that share a name', () => {
    expect(run(['Change (Bleach)', 'Change (InuYasha)'], 'Anime').length).toBe(2);
    expect(run(["A Cruel Angel's Thesis (Evangelion)", "A Cruel Angel's Thesis (Evangelion, Animenz)"], 'Anime')[0].name).toBe("A Cruel Angel's Thesis (Evangelion)");
  });
  it('keeps movements apart', () => expect(run(['Moonlight Sonata, 1st movement', 'Moonlight Sonata, 3rd movement']).length).toBe(2));
  it('orders by title and files accents and numbers', () => {
    expect(run(['Zoo', '"Aria"', 'Étude', '999', 'Щедрик']).map(p => p.letter)).toEqual(['#', 'A', 'E', 'Z', 'Щ']);
    expect(letterOf('Їхав козак')).toBe('Ї');
  });
});
