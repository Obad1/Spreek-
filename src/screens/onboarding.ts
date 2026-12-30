// src/screens/onboarding.ts — BUG-01: Onboarding modal with scroll lock + Continue button

import { Router } from '../router';
import { updateMainContent, openModal, closeModal } from '../ui/shell';
import { announce } from '../accessibility/a11y';

export function renderOnboardingScreen(router: Router): void {
  updateMainContent(`
    <section class="screen onboarding-screen" aria-labelledby="onboard-title">
      <div class="onboarding-card">
        <div class="onboarding-header">
          <h1 id="onboard-title">Welkom bij Spreek</h1>
          <p class="screen-sub">Learn Dutch — from first words to fluent conversation.</p>
        </div>

        <div class="onboarding-steps">
          <div class="step-step step-current" data-step="1">
            <h2>Step 1 of 3</h2>
            <p>Tell us a little about yourself so we can personalise your learning.</p>
          </div>
          <div class="step-step" data-step="2">
            <h2>Step 2 of 3</h2>
            <p>Choose your starting level.</p>
          </div>
          <div class="step-step" data-step="3">
            <h2>Step 3 of 3</h2>
            <p>Set your study goals.</p>
          </div>
        </div>

        <div class="onboarding-form" id="onboard-step-1">
          <div class="field">
            <label for="onboard-name">What should we call you?</label>
            <input type="text" id="onboard-name" placeholder="Your name" class="field" />
          </div>
          <div class="field">
            <label for="onboard-level">Your Dutch level</label>
            <select id="onboard-level" class="field">
              <option value="Pre-A1">Complete beginner (Pre-A1)</option>
              <option value="A1">Beginner (A1)</option>
              <option value="A2">Elementary (A2)</option>
            </select>
          </div>
          <div class="field">
            <label for="onboard-goal">Why are you learning Dutch?</label>
            <select id="onboard-goal" class="field">
              <option value="travel">Travel and holidays</option>
              <option value="work">Work and study</option>
              <option value="family">Family and friends</option>
              <option value="personal">Personal interest</option>
            </select>
          </div>
          <div class="field">
            <label for="onboard-duration">How much time per day?</label>
            <select id="onboard-duration" class="field">
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
            </select>
          </div>
        </div>

        <div class="onboarding-actions">
          <button class="btn btn-primary" id="onboard-continue">Continue</button>
          <button class="btn btn-outline" id="onboard-skip">Skip &amp; start as guest</button>
        </div>
      </div>
    </section>
  `);

  document.getElementById('onboard-continue')?.addEventListener('click', () => {
    const name = (document.getElementById('onboard-name') as HTMLInputElement)?.value || 'Guest';
    const level = (document.getElementById('onboard-level') as HTMLSelectElement)?.value || 'Pre-A1';
    announce(`Welcome, ${name}. Starting at level ${level}.`);
    router.navigate('today');
  });

  document.getElementById('onboard-skip')?.addEventListener('click', () => {
    announce('Starting as guest.');
    router.navigate('today');
  });
}
