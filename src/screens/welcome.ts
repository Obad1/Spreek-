// src/screens/welcome.ts — §2.2 Welcome / onboarding screen

import { activeProfileId } from '../data/profile';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderWelcome(router: Router): void {
  updateMainContent(`
    <section class="screen welcome-screen" aria-labelledby="welcome-title">
      <div class="world-hero welcome-hero">
        <div class="world-hero-copy">
          <h1 id="welcome-title">Spreek</h1>
          <p class="world-headline">Learn Dutch in a town you can explore.</p>
          <p>Start with your first words, order at the market, and work up to everyday conversations.</p>
          <div class="world-actions">
            <button class="btn btn-primary" id="btn-start">Start learning</button>
            <button class="btn world-secondary" id="btn-explore">Explore the world</button>
          </div>
          <button type="button" class="world-text-action" data-screen="walkthrough">First-session walkthrough</button>
          <small>Guest progress stays on this device.</small>
        </div>
        <img class="world-hero-image" src="/assets/game-covers/market-basket.webp" alt="" width="640" height="360" fetchpriority="high">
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
