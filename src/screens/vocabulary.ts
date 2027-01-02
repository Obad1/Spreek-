import { availableReference, installedReference, installReference, searchReference } from '../content/dictionary-reference-pack';
import { starterAudioFor } from '../content/starter-audio';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { createDictionary, dictionarySense, searchDictionary } from '../content/dictionary-search';
import { COURSE_VOCABULARY } from '../content/vocabulary';
import { dictionaryPackMetadata, installDictionary, installedDictionary } from '../content/dictionary-pack';
import { activeProfileId } from '../data/profile';
import { del, getAll, put } from '../data/storage';
import { FIRST_FOOD_AUDIO, FIRST_FOOD_SCENES } from '../content/first-food';
import { speak } from '../media/audio';
import { esc } from '../types';

export function renderVocabularyScreen(router: Router): void {
  updateMainContent(`
    <section class="screen vocab-screen">
      <header class="screen-header notebook-heading">
        <h1>Vocabulary</h1>
        <p class="screen-sub">Look up a word, hear it, and save it to practise again.</p>
      </header>
      <form class="vocab-search-panel" role="search" aria-label="Dutch–English dictionary">
        <label for="vocab-search">Search words</label>
        <p id="vocab-search-tip">Look up a Dutch word, an English meaning, or a form such as <em lang="nl">broden</em>.</p>
        <div class="vocab-search-row">
          <input type="search" id="vocab-search" placeholder="Try melk or appointment" autocomplete="off" spellcheck="false" aria-describedby="vocab-search-tip">
          <button type="submit" class="btn btn-primary">Search</button>
          <button type="button" class="btn btn-outline" id="vocab-clear" hidden>Clear</button>
        </div>
        <fieldset class="vocab-topics">
          <legend>Browse by topic</legend>
          ${[['all', 'All'], ['food', 'Food & drink'], ['travel', 'Travel'], ['daily', 'Daily life']].map(([id, name]) =>
            `<label><input type="radio" name="vocab-topic" value="${id}" ${id === 'all' ? 'checked' : ''}><span>${esc(name)}</span></label>`
          ).join('')}
        </fieldset>
        <div class="vocab-filters">
          <label><input type="checkbox" id="vocab-saved"> Saved words only</label>
          <label><input type="checkbox" id="vocab-draft"> Include draft vocabulary</label>
        </div>
      </form>
      <details class="card vocab-download" open aria-labelledby="vocab-pack-title">
        <summary id="vocab-pack-title">Town and appointments vocabulary</summary>
        <p id="vocab-pack-status" role="status">Checking availability…</p>
        <button type="button" id="vocab-pack-install" class="btn btn-outline" disabled>Download for offline use</button>
      </details>
      <section class="card" id="vocab-reference" aria-labelledby="vocab-reference-title" hidden>
        <h2 id="vocab-reference-title">Dutch reference dictionary</h2>
        <p id="vocab-reference-status" role="status"></p>
        <button type="button" id="vocab-reference-install" class="btn btn-outline" hidden>Download reference dictionary</button>
        <div id="vocab-reference-results" aria-label="Reference results"></div>
      </section>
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
  const packStatus = document.getElementById('vocab-pack-status')!;
  const install = document.querySelector<HTMLButtonElement>('#vocab-pack-install')!;
  let dictionary = { dictionarySense, searchDictionary };

  async function openDictionaryPack(): Promise<void> {
    let existingCount = 0;
    try {
      const { entries, current } = await installedDictionary();
      existingCount = entries.length;
      if (!packStatus.isConnected) return;
      if (entries.length) {
        dictionary = createDictionary([...COURSE_VOCABULARY, ...entries]);
        packStatus.textContent = `${entries.length} draft entries available offline. Turn on Include draft vocabulary to search them.`;
        install.hidden = current;
        render();
        if (current) return;
      }
      const manifest = await dictionaryPackMetadata();
      if (!packStatus.isConnected) return;
      packStatus.textContent = `${existingCount ? `${existingCount} entries available offline. ` : ''}${manifest.entries} draft entries · ${Math.ceil(manifest.sizeBytes / 1024)} KB download.`;
      install.textContent = existingCount ? 'Update offline vocabulary' : 'Download for offline use';
      install.disabled = false;
      install.onclick = async () => {
        install.disabled = true;
        try {
          await installDictionary(manifest);
          if (packStatus.isConnected) await openDictionaryPack();
        } catch {
          if (!packStatus.isConnected) return;
          packStatus.textContent = 'The pack could not be saved. Try again while online.';
          install.disabled = false;
        }
      };
    } catch {
      if (packStatus.isConnected) packStatus.textContent = existingCount ? `${existingCount} draft entries remain available offline. Connect to check for an update.` : 'Connect to the internet to download this pack. Built-in vocabulary is still available.';
    }
  }


  const referencePanel = document.querySelector<HTMLElement>('#vocab-reference')!;
  const referenceStatus = document.querySelector<HTMLElement>('#vocab-reference-status')!;
  const referenceResults = document.querySelector<HTMLElement>('#vocab-reference-results')!;
  const referenceInstall = document.querySelector<HTMLButtonElement>('#vocab-reference-install')!;
  let reference: Awaited<ReturnType<typeof installedReference>>;
  let referenceSearch = 0;

  async function renderReference(): Promise<void> {
    const ticket = ++referenceSearch;
    referenceResults.replaceChildren();
    if (!reference || !search.value.trim() || onlySaved.checked) return;
    try {
      const matches = await searchReference(reference, search.value);
      if (ticket !== referenceSearch || !referenceResults.isConnected) return;
      referenceResults.innerHTML = matches.slice(0, 30).map(word => `
        <article class="card">
          <h3 lang="nl">${esc(word.word)}</h3>
          <p>${esc(word.grammar ?? '')} · ${esc(word.english)}</p>
          ${word.plural ? `<p>Plural <span lang="nl">${esc(word.plural)}</span></p>` : ''}
          <p><a href="${esc(word.provenance.pageUrl)}">${esc(word.provenance.attribution)}</a>
            · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p>
        </article>`
      ).join('') || '<p>No reference matches.</p>';
    } catch {
      if (ticket === referenceSearch && referenceResults.isConnected) referenceResults.textContent = 'Reference search is unavailable.';
    }
  }

  async function openReference(): Promise<void> {
    try {
      reference = await installedReference();
      if (!referencePanel.isConnected) return;
      if (reference) {
        referencePanel.hidden = false;
        referenceStatus.textContent = `${reference.entries} reference entries available offline. Search above to see results.`;
        void renderReference();
      }
      const manifest = await availableReference();
      if (!referencePanel.isConnected || manifest.snapshot === reference?.revision) return;
      referencePanel.hidden = false;
      if (!reference) referenceStatus.textContent = `${manifest.entries} imported Dutch reference entries.`;
      referenceInstall.hidden = false;
      referenceInstall.textContent = reference ? 'Update reference dictionary' : 'Download reference dictionary';
      referenceInstall.onclick = async () => {
        referenceInstall.disabled = true;
        try {
          reference = await installReference(manifest);
          referenceInstall.hidden = true;
          referenceStatus.textContent = `${reference.entries} reference entries available offline. Search above to see results.`;
          void renderReference();
        } catch {
          referenceStatus.textContent = reference
            ? 'Update failed. Your installed reference is still available.'
            : 'The reference could not be downloaded.';
          referenceInstall.disabled = false;
        }
      };
    } catch {
      // A reference manifest is optional and separate from authored vocabulary.
    }
  }

  function topicMatches(word: { id: string; word: string; module: string }, topic: string): boolean {
    if (topic === 'all') return true;
    const food = Object.values(FIRST_FOOD_SCENES).some(scene => scene.word === word.word)
      || /food|caf[eé]|shopping|market|shop|cook/i.test(word.module);
    const travel = /station|transport|journey|travel|directions|getting around/i.test(word.module)
      || ['spoor.platform', 'fiets.vehicle'].includes(word.id);
    return topic === 'food' ? food : topic === 'travel' ? travel : !food && !travel;
  }

  function render(): void {
    clear.hidden = !search.value;
    void renderReference();
    const topic = String(new FormData(form).get('vocab-topic') ?? 'all');
    const words = dictionary.searchDictionary(search.value, word =>
      topicMatches(word, topic) &&
      (!onlySaved.checked || saved.has(word.id)) &&
      (draft.checked || word.status === 'starter' || saved.has(word.id)));

    count.textContent = `${words.length} ${words.length === 1 ? 'entry' : 'entries'}`;
    results.innerHTML = words.map(({ word, rank }) => {
      const picture = Object.values(FIRST_FOOD_SCENES).find(scene => scene.word === word.word);
      return `
      <article class="card notebook-word${picture ? ' notebook-word-illustrated' : ''}">
        ${picture ? `<div class="notebook-word-art"><span class="first-food-picture picture-${picture.picture}" aria-hidden="true"></span></div>` : ''}
        <div class="notebook-word-copy">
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
      </div>
      </article>
    `; }).join('') || '<p class="card">No matches in the available vocabulary. Try another spelling, a translation, or different filters.</p>';
  }

  results.onclick = async (event) => {
    const button = (event.target as HTMLElement).closest('button');
    if (!button) return;
    const word = dictionary.dictionarySense(button.dataset.save ?? button.dataset.speak ?? '');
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
  form.querySelectorAll<HTMLInputElement>('input[name="vocab-topic"]').forEach(topic => {
    topic.addEventListener('change', render);
  });
  onlySaved.onchange = render;
  draft.onchange = render;
  document.getElementById('btn-back-vocab')?.addEventListener('click', () => router.navigate('today'));
  render();
  void openDictionaryPack();
  void openReference();
  void getAll<{ profileId: string; senseId: string }>('savedWords').then((rows) => {
    for (const row of rows) if (row.profileId === profileId) saved.add(row.senseId);
    if (results.isConnected) render();
  }).catch(() => { status.textContent = 'Saved words are unavailable.'; });
}
