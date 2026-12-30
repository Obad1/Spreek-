// src/screens/review.ts — Review screen stub

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderReviewScreen(router: Router): void {
  updateMainContent(`
    <section class="screen review-screen" aria-labelledby="review-title">
      <header class="screen-header">
        <h1 id="review-title">Review</h1>
        <p class="screen-sub">Practise words and skills ready for review.</p>
      </header>
      <div class="card">
        <p>No reviews due at the moment.</p>
        <button class="btn btn-primary" id="btn-back-review">Back to Today</button>
      </div>
    </section>
  `);

  document.getElementById('btn-back-review')?.addEventListener('click', () => {
    router.navigate('today');
  });
}
