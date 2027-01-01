import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { COURSE_VOCABULARY } from '../content/vocabulary';
import { activeProfileId } from '../data/profile';
import { del, getAll, put } from '../data/storage';
import { FIRST_FOOD_AUDIO, FIRST_FOOD_SCENES } from '../content/first-food';
import { speak } from '../media/audio';
import { esc } from '../types';

export function renderVocabularyScreen(router: Router): void {
  updateMainContent(`
    <section class="screen vocab-screen">
      <h1>Vocabulary</h1>
      <p>Search the starter dictionary in Dutch or English.</p>
      <label for="vocab-search">Search words</label>
      <input type="search" id="vocab-search">
      <label><input type="checkbox" id="vocab-saved"> Saved words only</label>
      <label><input type="checkbox" id="vocab-draft"> Include draft vocabulary</label>
      <p id="vocab-status" role="status"></p>
      <div id="vocab-results"></div>
      <button class="btn btn-outline" id="btn-back-vocab">Back to Today</button>
    </section>
  `);
  const search = document.querySelector<HTMLInputElement>('#vocab-search')!;
  const onlySaved = document.querySelector<HTMLInputElement>('#vocab-saved')!;
  const draft = document.querySelector<HTMLInputElement>('#vocab-draft')!;
  const results = document.getElementById('vocab-results')!;
  const status = document.getElementById('vocab-status')!;
  const profileId = activeProfileId();
  const saved = new Set<string>();

  function render(): void {
    const query = search.value.normalize('NFC').trim().toLowerCase();
    const eligible = COURSE_VOCABULARY.filter((word) =>
      (!onlySaved.checked || saved.has(word.id)) &&
      (draft.checked || word.status === 'starter' || saved.has(word.id)));
    const rank = (word: (typeof COURSE_VOCABULARY)[number]) => {
      if (!query) return 0;
      const headword = word.word.toLowerCase();
      const lemma = headword.replace(/^(de|het) /, '');
      const forms = [...word.plural.split(/\s*\/\s*/), ...('forms' in word && word.forms ? word.forms : [])];
      if (headword === query || lemma === query) return 0;
      if (forms.includes(query)) return 1;
      if (word.english.toLowerCase().split(/[, (]/)[0] === query) return 2;
      if ([headword, lemma, ...forms].some((form) => form.startsWith(query))) return 3;
      if ([headword, word.english.toLowerCase(), ...forms].some((field) => field.includes(query))) return 4;
      if (query === 'broot' && word.id === 'brood.food') return 5;
      return Infinity;
    };
    const words = eligible.map((word) => ({ word, rank: rank(word) }))
      .filter((entry) => Number.isFinite(entry.rank)).sort((a, b) => a.rank - b.rank);

    results.innerHTML = words.map(({ word, rank }) => `
      <article class="card">
        <h2 lang="nl">${esc(word.word)}</h2>
        ${rank === 5 ? '<p>Spelling suggestion</p>' : rank === 1 ? '<p>Matched an inflected form</p>' : ''}
        ${'grammar' in word && word.grammar ? `<p>${esc(word.grammar)}</p>` : ''}
        <p>${esc(word.english)}${word.plural ? ` · plural: ${esc(word.plural)}` : ''}</p>
        ${word.example ? `<p lang="nl">${esc(word.example)}</p><p>${esc(word.translation)}</p>` : `<p>${esc(word.module)} · Draft for teacher review</p>`}
        <button class="btn btn-outline" data-speak="${word.id}">Hear word</button>
        <button class="btn btn-outline" data-speak="${word.id}" data-speed="slow">Hear slowly</button>
        ${word.example ? `<button class="btn btn-outline" data-speak="${word.id}" data-speed="sentence">Hear example</button>` : ''}
        <button class="btn btn-outline" data-save="${word.id}" aria-pressed="${saved.has(word.id)}">${saved.has(word.id) ? 'Remove from saved words' : 'Save word'}</button>
      </article>
    `).join('') || '<p>No matching entries in the starter dictionary.</p>';
  }

  results.onclick = async (event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (!button) return;
    const word = COURSE_VOCABULARY.find(({ id }) => id === (button.dataset.save ?? button.dataset.speak));
    if (!word) return;
    if (button.dataset.speak) {
      const sentence = button.dataset.speed === 'sentence';
      const clip = Object.entries(FIRST_FOOD_SCENES).find(([, scene]) => scene.word === word.word);
      speak(sentence ? word.example : word.word, {
        clipUrl: !sentence && clip ? FIRST_FOOD_AUDIO[clip[0]] : undefined,
        speed: button.dataset.speed === 'slow' ? 0.8 : 1,
        onError: () => { status.textContent = 'Dutch audio is unavailable on this device.'; },
      });
      return;
    }
    button.disabled = true;
    try {
      if (saved.has(word.id)) {
        await del('savedWords', [profileId, word.id]);
        saved.delete(word.id);
      } else {
        await put('savedWords', { profileId, senseId: word.id });
        saved.add(word.id);
      }
      if (results.isConnected) render();
    } catch {
      button.disabled = false;
      status.textContent = 'Could not update your saved words. Try again.';
    }
  };

  search.oninput = render;
  onlySaved.onchange = render;
  draft.onchange = render;
  document.getElementById('btn-back-vocab')?.addEventListener('click', () => router.navigate('today'));
  void getAll<{ profileId: string; senseId: string }>('savedWords').then((rows) => {
    for (const row of rows) if (row.profileId === profileId) saved.add(row.senseId);
    if (results.isConnected) render();
  }).catch(() => { status.textContent = 'Saved words are unavailable.'; });
}
