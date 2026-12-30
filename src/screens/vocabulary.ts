// src/screens/vocabulary.ts — Vocabulary screen stub

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderVocabularyScreen(router: Router): void {
  updateMainContent(`
    <section class="screen vocab-screen" aria-labelledby="vocab-title">
      <header class="screen-header">
        <h1 id="vocab-title">Vocabulary</h1>
        <p class="screen-sub">Search and review your Dutch words.</p>
      </header>
      <div class="card">
        <p>Vocabulary screen — coming soon.</p>
        <button class="btn btn-primary" id="btn-back-vocab">Back to Today</button>
      </div>
    </section>
  `);

  document.getElementById('btn-back-vocab')?.addEventListener('click', () => {
    router.navigate('today');
  });
}
