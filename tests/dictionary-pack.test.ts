import { describe, expect, it } from 'vitest';
import { validateDictionaryEntries } from '../src/content/dictionary-pack';
import { createDictionary } from '../src/content/dictionary-search';
import entries from '../public/dictionary/town-v1.json';

describe('downloadable dictionary', () => {
  it('indexes all authenticated pack entries with stable sense IDs', () => {
    const dictionary = createDictionary(validateDictionaryEntries(entries));
    expect(dictionary.searchDictionary('haltes', () => true)[0]?.word.id).toBe('halte.stop');
    expect(dictionary.dictionarySense('uitslag.result')?.word).toBe('de uitslag');
  });

  it('rejects partial entries and collisions with bundled or downloaded senses', () => {
    expect(() => validateDictionaryEntries([{ ...entries[0], provenance: undefined }])).toThrow();
    expect(() => validateDictionaryEntries([{ ...entries[0], id: 'melk.drink' }])).toThrow();
    expect(() => validateDictionaryEntries([entries[0], entries[0]])).toThrow();
  });
});
