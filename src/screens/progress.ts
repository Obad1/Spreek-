// src/screens/progress.ts — Progress screen

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderProgressScreen(router: Router): void {
  updateMainContent(`
    <section class="screen progress-screen" aria-labelledby="progress-title">
      <header class="screen-header">
        <h1 id="progress-title">Progress</h1>
        <p class="screen-sub">Track your Dutch learning journey.</p>
      </header>

      <div class="progress-overview">
        <div class="progress-card">
          <h3>Streak</h3>
          <div class="streak-value">0 days</div>
          <p class="streak-sub">Keep practising daily.</p>
        </div>
        <div class="progress-card">
          <h3>Lessons Complete</h3>
          <div class="streak-value">0</div>
          <p class="streak-sub">Start with 00A-A.</p>
        </div>
        <div class="progress-card">
          <h3>Skills Reviewed</h3>
          <div class="streak-value">0</div>
          <p class="streak-sub">Review due items regularly.</p>
        </div>
      </div>

      <div class="progress-skills">
        <h2>Skills</h2>
        <div class="skills-list">
          <div class="skill-card">
            <h4>Greetings</h4>
            <p class="skill-stage">Stage: Not started</p>
            <div class="skill-bar">
              <div class="skill-bar-fill" style="width: 0%"></div>
            </div>
          </div>
          <div class="skill-card">
            <h4>Numbers & Time</h4>
            <p class="skill-stage">Stage: Not started</p>
            <div class="skill-bar">
              <div class="skill-bar-fill" style="width: 0%"></div>
            </div>
          </div>
          <div class="skill-card">
            <h4>Food & Drink</h4>
            <p class="skill-stage">Stage: Not started</p>
            <div class="skill-bar">
              <div class="skill-bar-fill" style="width: 0%"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `);
}
