// src/screens/explore.ts — Explore / World map screen

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { announce } from '../accessibility/a11y';

export function renderExploreScreen(router: Router): void {
  updateMainContent(`
    <section class="screen explore-screen" aria-labelledby="explore-title">
      <header class="screen-header">
        <h1 id="explore-title">Explore</h1>
        <p class="screen-sub">Practise Dutch in the town.</p>
      </header>

      <div class="explore-map" role="region" aria-label="Town map">
        <div class="map-placeholder">
          <h3>Town Map</h3>
          <p>Explore the neighbourhood: bakery, supermarket, train station, hospital, and more.</p>
          <div class="map-locations">
            <div class="location-card" data-location="bakery">
              <h4>🥐 Bakery</h4>
              <p>Practise ordering bread and pastries.</p>
              <button class="btn btn-primary" id="loc-bakery">Visit</button>
            </div>
            <div class="location-card" data-location="supermarket">
              <h4>🛒 Supermarket</h4>
              <p>Practise shopping and quantities.</p>
              <button class="btn btn-primary" id="loc-supermarket">Visit</button>
            </div>
            <div class="location-card" data-location="station">
              <h4>🚉 Train Station</h4>
              <p>Practise directions and schedules.</p>
              <button class="btn btn-primary" id="loc-station">Visit</button>
            </div>
            <div class="location-card" data-location="hospital">
              <h4>🏥 Hospital</h4>
              <p>Practise symptoms and appointments.</p>
              <button class="btn btn-primary" id="loc-hospital">Visit</button>
            </div>
          </div>
        </div>
      </div>

      <div class="explore-missions" role="region" aria-label="Missions">
        <h2>Missions</h2>
        <div class="mission-list">
          <div class="mission-card">
            <h3>First Words</h3>
            <p>Learn water, milk, bread, and fish.</p>
            <button class="btn btn-primary" id="mission-first-words">Start</button>
          </div>
          <div class="mission-card">
            <h3>Introductions</h3>
            <p>Give your name and ask for theirs.</p>
            <button class="btn btn-primary" id="mission-introductions">Start</button>
          </div>
        </div>
      </div>
    </section>
  `);

  document.querySelectorAll('[id^="loc-"]').forEach((el) => {
    el.addEventListener('click', () => {
      const loc = el.id.replace('loc-', '');
      announce(`Visited ${loc}.`);
    });
  });
  document.querySelectorAll('[id^="mission-"]').forEach((el) => {
    el.addEventListener('click', () => {
      const mission = el.id.replace('mission-', '');
      announce(`Started mission: ${mission}.`);
    });
  });
}
