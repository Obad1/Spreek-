import { starterAudioFor } from '../content/starter-audio';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { dictionarySense, searchDictionary } from '../content/dictionary-search';
import { activeProfileId } from '../data/profile';
import { del, getAll, put } from '../data/storage';
import { FIRST_FOOD_AUDIO, FIRST_FOOD_SCENES } from '../content/first-food';
import { speak } from '../media/audio';
import { esc } from '../types';

export function renderVocabularyScreen(router: Router): void {
  updateMainContent(`
    <section class="screen vocab-screen">
      <header class="screen-header"><h1>Vocabulary</h1></header>
      <form class="vocab-search-panel" role="search" aria-label="Dutch–English dictionary">
        <label for="vocab-search">Search words</label>
        <p id="vocab-search-tip">Look up a Dutch word, an English meaning, or a form such as <em lang="nl">broden</em>.</p>
        <div class="vocab-search-row">
          <input type="search" id="vocab-search" placeholder="Try melk or appointment" autocomplete="off" spellcheck="false" aria-describedby="vocab-search-tip">
          <button type="submit" class="btn btn-primary">Search</button>
          <button type="button" class="btn btn-outline" id="vocab-clear" hidden>Clear</button>
        </div>
        <div class="vocab-filters">
          <label><input type="checkbox" id="vocab-saved"> Saved words only</label>
          <label><input type="checkbox" id="vocab-draft"> Include draft vocabulary</label>
        </div>
      </form>
      <p id="vocab-status" role="status"></p>
      <p id="vocab-count"></p>
      <div id="vocab-results" class="vocab-results" aria-label="Dictionary results"></div>
      <button class="btn btn-outline" id="btn-back-vocab">Back to Today</button>
    </section>
  `);
  const search = document.querySelector<HTMLInputElement>('#vocab-search')!;
  const form = search.form!;
  const clear = document.querySelector<HTMLButtonElement>('#vocab-clear')!;
  const count = document.getElementById('vocab-count')!;
  const onlySaved = document.querySelector<HTMLInputElement>('#vocab-saved')!;
  const draft = document.querySelector<HTMLInputElement>('#vocab-draft')!;
  const results = document.getElementById('vocab-results')!;
  const status = document.getElementById('vocab-status')!;
  const profileId = activeProfileId();
  const saved = new Set<string>();

  function render(): void {
    clear.hidden = !search.value;
    const words = searchDictionary(search.value, word =>
      (!onlySaved.checked || saved.has(word.id)) &&
      (draft.checked || word.status === 'starter' || saved.has(word.id)));

    count.textContent = `${words.length} ${words.length === 1 ? 'entry' : 'entries'}`;
    results.innerHTML = words.map(({ word, rank }) => `
      <article class="card">
        <h2 lang="nl">${esc(word.word)}</h2>
        ${rank === 5 ? '<p>Spelling suggestion</p>' : rank === 1 ? '<p>Matched an inflected form</p>' : ''}
        ${'grammar' in word && word.grammar ? `<p>${esc(word.grammar)}</p>` : ''}
        ${'provenance' in word && word.provenance ? `<p class="vocab-provenance">${esc(word.provenance)}</p>` : ''}
        <p>${esc(word.english)}${word.plural ? ` · plural: ${esc(word.plural)}` : ''}</p>
        ${word.example ? `<p lang="nl">${esc(word.example)}</p><p>${esc(word.translation)}</p>` : `<p>${esc(word.module)} · Draft for teacher review</p>`}
        <button type="button" class="btn btn-outline" data-speak="${word.id}">Hear word</button>
        <button type="button" class="btn btn-outline" data-speak="${word.id}" data-speed="slow">Hear slowly</button>
        ${word.example ? `<button class="btn btn-outline" data-speak="${word.id}" data-speed="sentence">Hear example</button>` : ''}
        <button type="button" class="btn btn-outline" data-save="${word.id}" aria-pressed="${saved.has(word.id)}">${saved.has(word.id) ? 'Remove from saved words' : 'Save word'}</button>
      </article>
    `).join('') || '<p class="card">No matches in the available vocabulary. Try another spelling, a translation, or different filters.</p>';
  }

  results.onclick = async (event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (!button) return;
    const word = dictionarySense(button.dataset.save ?? button.dataset.speak ?? '');
    if (!word) return;
    if (button.dataset.speak) {
      const sentence = button.dataset.speed === 'sentence';
      const clip = Object.entries(FIRST_FOOD_SCENES).find(([, scene]) => scene.word === word.word);
      speak(sentence ? word.example : word.word, {
        clipUrl: sentence ? starterAudioFor(word.example) : clip ? FIRST_FOOD_AUDIO[clip[0]] : undefined,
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
      if (results.isConnected) {
        render();
        if (document.activeElement === document.body) {
          const replacement = [...results.querySelectorAll<HTMLButtonElement>('[data-save]')].find(control => control.dataset.save === word.id);
          (replacement ?? search).focus();
        }
      }
    } catch {
      button.disabled = false;
      status.textContent = 'Could not update your saved words. Try again.';
    }
  };

  form.onsubmit = event => {
    event.preventDefault();
    render();
    status.textContent = `Search updated. ${count.textContent}.`;
  };
  clear.onclick = () => {
    search.value = '';
    render();
    search.focus();
  };
  search.oninput = () => {
    status.textContent = '';
    render();
  };
  onlySaved.onchange = render;
  draft.onchange = render;
  document.getElementById('btn-back-vocab')?.addEventListener('click', () => router.navigate('today'));
  render();
  void getAll<{ profileId: string; senseId: string }>('savedWords').then((rows) => {
    for (const row of rows) if (row.profileId === profileId) saved.add(row.senseId);
    if (results.isConnected) render();
  }).catch(() => { status.textContent = 'Saved words are unavailable.'; });
}
