// src/screens/assessment.ts — Assessment screen

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { announce } from '../accessibility/a11y';

export function renderAssessmentScreen(router: Router): void {
  updateMainContent(`
    <section class="screen assessment-screen" aria-labelledby="assess-title">
      <header class="screen-header">
        <h1 id="assess-title">Assessment</h1>
        <p class="screen-sub">Check your Dutch level.</p>
      </header>

      <div class="assessment-options">
        <div class="assess-card">
          <h3>Placement Test</h3>
          <p class="assess-sub">Optional short check to find your starting level.</p>
          <span class="chip">~20 min</span>
          <button class="btn btn-primary" id="assess-placement">Start Placement</button>
        </div>
        <div class="assess-card">
          <h3>Module Checkpoints</h3>
          <p class="assess-sub">Test your knowledge after completing modules.</p>
          <span class="chip">~10 min</span>
          <button class="btn btn-outline" id="assess-checkpoint">Start Checkpoint</button>
        </div>
        <div class="assess-card">
          <h3>Level Portfolios</h3>
          <p class="assess-sub">Review your work across levels.</p>
          <span class="chip">~30 min</span>
          <button class="btn btn-outline" id="assess-portfolio">View Portfolios</button>
        </div>
      </div>

      <div class="assess-note">
        <p>⚠️ This is a learning tool, not a certification. Results help guide your study plan.</p>
      </div>
    </section>
  `);

  document.getElementById('assess-placement')?.addEventListener('click', () => {
    announce('Placement test started.');
  });
}
