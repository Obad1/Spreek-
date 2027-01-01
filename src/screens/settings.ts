// src/screens/settings.ts — Settings screen stub

import { activeProfileId, clearLearnerLocalData, learnerLocalData, profileKey, selectProfile } from '../data/profile';
import { deleteLearnerData, exportLearnerData, getAll } from '../data/storage';
import { esc, Profile } from '../types';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

import { firstFoodPackStatus, installFirstFoodPack, removeFirstFoodPack } from '../media/first-food-pack';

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
        <h2>Offline downloads</h2>
        <p>Save the first-food audio and videos to practise without internet.</p>
        <p id="food-pack-status" role="status">Checking download…</p>
        <button type="button" class="btn btn-outline" id="food-pack-download" disabled>Download first-food media</button>
        <button type="button" class="btn btn-outline" id="food-pack-remove" hidden>Remove download</button>
        <h2>Help</h2>
        <button type="button" class="btn btn-outline" data-screen="walkthrough">First-session walkthrough</button>
        <h2>Privacy</h2>
        <button class="btn btn-outline" data-screen="assessment">Assessment</button>
        <button class="btn btn-outline" data-screen="progress">Progress</button>
        <button class="btn btn-outline" data-screen="explore">Explore</button>
        <button class="btn btn-outline" data-screen="vocabulary">Vocabulary</button>
        <button class="btn btn-outline" data-screen="conversations">Conversations</button>
        <button class="btn btn-outline" data-screen="review">Review</button>
        <p>Your progress stays on this device.</p>
        <button type="button" class="btn btn-outline" id="export-progress">Export my progress</button>
        <details id="delete-profile">
          <summary>Delete my data</summary>
          <p>Delete this profile, its progress, saved words, assessment results, preferences, and game drafts from this device. Other profiles and shared content remain available.</p>
          <button type="button" class="btn btn-outline" id="confirm-delete-profile">Permanently delete this profile</button>
        </details>
        <small>Build <code>${__SPREEK_COMMIT__.slice(0, 12)}</code></small>
        <button class="btn btn-outline" id="btn-back-settings">Back to Today</button>
      </div>
    </section>
  `);

  const packStatus = document.getElementById('food-pack-status')!;
  const downloadPack = document.querySelector<HTMLButtonElement>('#food-pack-download')!;
  const removePack = document.querySelector<HTMLButtonElement>('#food-pack-remove')!;
  async function refreshPack(): Promise<void> {
    try {
      const pack = await firstFoodPackStatus();
      const size = `${Math.ceil(pack.bytes / 1024)} KB`;
      packStatus.textContent = pack.installed ? `Verified for offline use · ${size}` : `Available to download · ${size}`;
      downloadPack.disabled = pack.installed;
      removePack.hidden = !pack.installed;
    } catch {
      packStatus.textContent = 'Download status unavailable. Connect to the internet and try again.';
      downloadPack.disabled = false;
    }
  }
  void refreshPack();
  downloadPack.onclick = async () => {
    downloadPack.disabled = removePack.disabled = true;
    packStatus.textContent = 'Starting download…';
    try {
      await installFirstFoodPack((done, total) => { packStatus.textContent = `Verified ${done} of ${total} files.`; });
      await refreshPack();
    } catch {
      packStatus.textContent = 'The download could not be verified. Try again while online.';
      downloadPack.disabled = false;
    } finally {
      removePack.disabled = false;
    }
  };
  removePack.onclick = async () => {
    removePack.disabled = true;
    try {
      await removeFirstFoodPack();
      await refreshPack();
    } catch {
      packStatus.textContent = 'Could not remove the download. Try again.';
    } finally {
      removePack.disabled = false;
    }
  };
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
  const exportButton = document.querySelector<HTMLButtonElement>('#export-progress')!;
  const deleteButton = document.querySelector<HTMLButtonElement>('#confirm-delete-profile')!;
  exportButton.onclick = async () => {
    exportButton.disabled = deleteButton.disabled = true;
    const id = activeProfileId();
    try {
      const data = { version: 1, exportedAt: new Date().toISOString(), ...await exportLearnerData(id), drafts: learnerLocalData(id) };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const download = document.createElement('a');
      download.href = url;
      download.download = 'spreek-progress.json';
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Your export is ready.';
    } catch {
      status.textContent = 'Could not export your progress. Try again.';
    } finally {
      exportButton.disabled = deleteButton.disabled = false;
    }
  };
  deleteButton.onclick = async () => {
    exportButton.disabled = deleteButton.disabled = true;
    const id = activeProfileId();
    try {
      await deleteLearnerData(id);
      clearLearnerLocalData(id);
      const [next] = await getAll<Profile>('profiles');
      if (next) selectProfile(next.id);
      router.navigate(next ? 'today' : 'welcome');
    } catch {
      exportButton.disabled = deleteButton.disabled = false;
      status.textContent = 'Could not complete deletion. Try again.';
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
