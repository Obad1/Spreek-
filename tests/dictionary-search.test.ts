import { describe, expect, it } from 'vitest';
import { dictionarySense, searchDictionary } from '../src/content/dictionary-search';

describe('dictionary search', () => {
  it('matches articles, accents and inflections', () => {
    expect(searchDictionary(' HET  BRÓÓD ', () => true)[0].word.id).toBe('brood.food');
    expect(searchDictionary('broden', () => true)[0]).toMatchObject({ rank: 1, word: { id: 'brood.food' } });
  });

  it('keeps separate senses and matches English reverse lookup', () => {
    expect(searchDictionary('recept', () => true).filter(result => result.rank === 0).map(result => result.word.id))
      .toEqual(['recept.prescription', 'recept.recipe']);
    expect(searchDictionary('prescription', () => true)[0].word.id).toBe('recept.prescription');
  });

  it('respects the selected scope and handles unknown entries', () => {
    expect(searchDictionary('prescription', word => word.status === 'starter')).toEqual([]);
    expect(searchDictionary('qzzzz', () => true)).toEqual([]);
    expect(dictionarySense('melk.drink')?.word).toBe('de melk');
    expect(searchDictionary('broot', () => true)[0]).toMatchObject({ rank: 5, word: { id: 'brood.food' } });
  });
});
