// src/screens/settings.ts — Settings screen stub

import { activeProfileId, profileKey, selectProfile } from '../data/profile';
import { getAll } from '../data/storage';
import { esc, Profile } from '../types';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

declare const __SPREEK_COMMIT__: string;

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
          <input type="checkbox" id="setting-sfx" /> Sound effects
        </label>
        <p>Listen buttons still play requested speech.</p>
        <div id="profile-picker"></div>
        <p id="settings-status" role="status"></p>
        <h2>Privacy</h2>
        <button class="btn btn-outline" data-screen="assessment">Assessment</button>
        <button class="btn btn-outline" data-screen="progress">Progress</button>
        <button class="btn btn-outline" data-screen="explore">Explore</button>
        <button class="btn btn-outline" data-screen="vocabulary">Vocabulary</button>
        <button class="btn btn-outline" data-screen="conversations">Conversations</button>
        <button class="btn btn-outline" data-screen="review">Review</button>
        <p>Your progress stays on this device.</p>
        <small>Build <code>${__SPREEK_COMMIT__.slice(0, 12)}</code></small>
        <button class="btn btn-outline" id="btn-back-settings">Back to Today</button>
      </div>
    </section>
  `);

  const sfx = document.querySelector<HTMLInputElement>('#setting-sfx')!;
  const status = document.getElementById('settings-status')!;
  sfx.checked = localStorage.getItem(profileKey('sound-effects')) !== 'off';
  sfx.onchange = () => {
    try {
      localStorage.setItem(profileKey('sound-effects'), sfx.checked ? 'on' : 'off');
    } catch {
      sfx.checked = !sfx.checked;
      status.textContent = 'Could not save your audio preference.';
    }
  };
  const picker = document.getElementById('profile-picker')!;
  void getAll<Profile>('profiles').then((profiles) => {
    if (!picker.isConnected || profiles.length < 2) return;
    picker.innerHTML = `<label>Profile <select>${profiles.map((profile) =>
      `<option value="${esc(profile.id)}" ${profile.id === activeProfileId() ? 'selected' : ''}>${esc(profile.name)}</option>`).join('')}</select></label>`;
    const select = picker.querySelector('select')!;
    select.onchange = () => {
      selectProfile(select.value);
      router.navigate('today');
    };
  }).catch(() => { status.textContent = 'Profiles are unavailable.'; });
  document.getElementById('btn-back-settings')?.addEventListener('click', () => {
    router.navigate('today');
  });
}
