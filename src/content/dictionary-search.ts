import { COURSE_VOCABULARY } from './vocabulary';

export interface Sense {
  id: string;
  word: string;
  english: string;
  plural: string;
  example: string;
  translation: string;
  module: string;
  status: string;
  forms?: string[];
  grammar?: string;
  provenance?: string;
}

export function normalizeDictionaryQuery(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function indexSense(word: Sense) {
  const headword = normalizeDictionaryQuery(word.word);
  const english = normalizeDictionaryQuery(word.english);
  return {
    word,
    headword,
    lemma: headword.replace(/^(de|het) /, ''),
    english,
    glosses: english.split(',').flatMap(gloss => {
      const term = gloss.split('(')[0].trim();
      return [term, term.replace(/^to /, '')];
    }),
    forms: [...word.plural.split(/\s*\/\s*/), ...('forms' in word ? word.forms ?? [] : [])].map(normalizeDictionaryQuery).filter(Boolean),
  };
}

export function createDictionary(entries: readonly Sense[]) {
  const senses = entries.map(indexSense);
  const byId = new Map(entries.map(word => [word.id, word]));
  const searchIndex = new Map<string, (typeof senses)[number][]>();
  for (const entry of senses) {
    const keys = new Set<string>();
    for (const field of [entry.headword, entry.english, ...entry.forms]) {
      for (let index = 0; index < field.length; index++) {
        keys.add(field[index]);
        if (index + 1 < field.length) keys.add(field.slice(index, index + 2));
      }
    }
    if (entry.word.id === 'brood.food') keys.add('br');
    for (const key of keys) {
      const matches = searchIndex.get(key) ?? [];
      matches.push(entry);
      searchIndex.set(key, matches);
    }
  }

  function dictionarySense(id: string): Sense | undefined {
    return byId.get(id);
  }

  function searchDictionary(rawQuery: string, eligible: (word: Sense) => boolean) {
    const query = normalizeDictionaryQuery(rawQuery);
    const candidates = query ? searchIndex.get(query.slice(0, 2)) ?? [] : senses;
    return candidates.flatMap(entry => {
      if (!eligible(entry.word)) return [];
      const { word, headword, lemma, english, glosses, forms } = entry;
      let rank = Infinity;
      if (!query || headword === query || lemma === query) rank = 0;
      else if (forms.includes(query)) rank = 1;
      else if (glosses.includes(query)) rank = 2;
      else if ([headword, lemma, ...forms, ...glosses].some(field => field.startsWith(query))) rank = 3;
      else if ([headword, english, ...forms].some(field => field.includes(query))) rank = 4;
      else if (query === 'broot' && word.id === 'brood.food') rank = 5;
      return Number.isFinite(rank) ? [{ word, rank }] : [];
    }).sort((a, b) => a.rank - b.rank);
  }
  return { dictionarySense, searchDictionary };
}

export const { dictionarySense, searchDictionary } = createDictionary(COURSE_VOCABULARY);
