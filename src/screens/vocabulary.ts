import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { FIRST_WORDS } from '../content/vocabulary';
import { activeProfileId } from '../data/profile';
import { del, getAll, put } from '../data/storage';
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
      <p id="vocab-status" role="status"></p>
      <div id="vocab-results"></div>
      <button class="btn btn-outline" id="btn-back-vocab">Back to Today</button>
    </section>
  `);
  const search = document.querySelector<HTMLInputElement>('#vocab-search')!;
  const onlySaved = document.querySelector<HTMLInputElement>('#vocab-saved')!;
  const results = document.getElementById('vocab-results')!;
  const status = document.getElementById('vocab-status')!;
  const profileId = activeProfileId();
  const saved = new Set<string>();

  function render(): void {
    const query = search.value.normalize('NFC').trim().toLowerCase();
    const words = FIRST_WORDS.filter((word) =>
      (!onlySaved.checked || saved.has(word.id)) &&
      [word.word, word.english, word.plural].some((field) => field.toLowerCase().includes(query)));
    results.innerHTML = words.map((word) => `
      <article class="card">
        <h2 lang="nl">${esc(word.word)}</h2>
        <p>${esc(word.english)}${word.plural ? ` · plural: ${esc(word.plural)}` : ''}</p>
        <p lang="nl">${esc(word.example)}</p><p>${esc(word.translation)}</p>
        <button class="btn btn-outline" data-speak="${word.id}">Listen</button>
        <button class="btn btn-outline" data-save="${word.id}" aria-pressed="${saved.has(word.id)}">${saved.has(word.id) ? 'Remove from saved words' : 'Save word'}</button>
      </article>
    `).join('') || '<p>No matching entries in the starter dictionary.</p>';
  }

  results.onclick = async (event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (!button) return;
    const word = FIRST_WORDS.find(({ id }) => id === (button.dataset.save ?? button.dataset.speak));
    if (!word) return;
    if (button.dataset.speak) {
      speak(word.example, { onError: () => { status.textContent = 'Dutch audio is unavailable on this device.'; } });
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
  document.getElementById('btn-back-vocab')?.addEventListener('click', () => router.navigate('today'));
  void getAll<{ profileId: string; senseId: string }>('savedWords').then((rows) => {
    for (const row of rows) if (row.profileId === profileId) saved.add(row.senseId);
    if (results.isConnected) render();
  }).catch(() => { status.textContent = 'Saved words are unavailable.'; });
}
