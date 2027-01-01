// src/screens/welcome.ts — §2.2 Welcome / onboarding screen

import { activeProfileId } from '../data/profile';
import { Router } from '../router';
import { updateMainContent, showToast } from '../ui/shell';

export function renderWelcome(router: Router): void {
  updateMainContent(`
    <section class="screen welcome-screen" aria-labelledby="welcome-title">
      <div class="hero">
        <div class="hero-content">
          <h1 id="welcome-title">Spreek</h1>
          <p class="hero-sub">learn Dutch through starter lessons and everyday conversations.</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-large" id="btn-start">Start learning</button>
            <button type="button" class="btn btn-outline" data-screen="walkthrough">First-session walkthrough</button>
            <button class="btn btn-ghost" id="btn-explore">Explore the world</button>
          </div>
          <p class="hero-note">Guest mode — your progress stays on this device.</p>
        </div>
        <div class="hero-art" aria-hidden="true">
          <svg viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dutch landscape">
            <rect width="400" height="200" fill="#F7F3EB"/>
            <path d="M0 140 Q100 120 200 140 T400 140" fill="#DED5C5"/>
            <circle cx="340" cy="60" r="40" fill="#EDB552"/>
          </svg>
        </div>
      </div>
      <div class="quick-start">
        <h2>What you'll learn</h2>
        <ul class="feature-list">
          <li><span class="chip">Pre-A1</span> Greetings, numbers, first food words</li>
          <li><span class="chip">A1</span> Introductions, cafés, directions, shops</li>
          <li><span class="chip">A2</span> Appointments, health, housing, travel</li>
        </ul>
      </div>
    </section>
  `);

  document.getElementById('btn-start')?.addEventListener('click', () => {
    router.navigate(activeProfileId() === 'guest' ? 'onboarding' : 'learn');
  });
  document.getElementById('btn-explore')?.addEventListener('click', () => {
    router.navigate('explore');
  });
}
