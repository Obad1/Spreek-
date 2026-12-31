import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { COURSE_VOCABULARY } from '../content/vocabulary';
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
      <label><input type="checkbox" id="vocab-draft"> Include A1–B1 draft vocabulary</label>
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
    const words = COURSE_VOCABULARY.filter((word) =>
      (!onlySaved.checked || saved.has(word.id)) &&
      (draft.checked || word.status === 'starter' || saved.has(word.id)) &&
      [word.word, word.english, word.plural].some((field) => field.toLowerCase().includes(query)));
    results.innerHTML = words.map((word) => `
      <article class="card">
        <h2 lang="nl">${esc(word.word)}</h2>
        <p>${esc(word.english)}${word.plural ? ` · plural: ${esc(word.plural)}` : ''}</p>
        ${word.example ? `<p lang="nl">${esc(word.example)}</p><p>${esc(word.translation)}</p>` : `<p>${esc(word.module)} · Draft for teacher review</p>`}
        <button class="btn btn-outline" data-speak="${word.id}">Listen</button>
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
      speak(word.example || word.word, { onError: () => { status.textContent = 'Dutch audio is unavailable on this device.'; } });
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
