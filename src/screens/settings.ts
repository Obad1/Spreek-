// src/screens/settings.ts — Settings screen stub

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderSettingsScreen(router: Router): void {
  updateMainContent(`
    <section class="screen settings-screen" aria-labelledby="settings-title">
      <header class="screen-header">
        <h1 id="settings-title">Settings</h1>
        <p class="screen-sub">Audio, playback, downloadable packs, privacy.</p>
      </header>
      <div class="card">
        <h2>Audio</h2>
        <label class="setting-row">
          <input type="checkbox" id="setting-speech" /> Speech playback
        </label>
        <label class="setting-row">
          <input type="checkbox" id="setting-sfx" /> Sound effects
        </label>
        <h2>Privacy</h2>
        <p>Your progress stays on this device.</p>
        <button class="btn btn-outline" id="btn-back-settings">Back to Today</button>
      </div>
    </section>
  `);

  document.getElementById('btn-back-settings')?.addEventListener('click', () => {
    router.navigate('today');
  });
}
