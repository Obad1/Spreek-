// src/screens/conversations.ts — Conversations screen

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';


export function renderConversationsScreen(router: Router): void {
  updateMainContent(`
    <section class="screen conversations-screen" aria-labelledby="conv-title">
      <header class="screen-header">
        <h1 id="conv-title">Conversations</h1>
        <p class="screen-sub">Practise Dutch conversations in real situations.</p>
      </header>

      <div class="conv-list" role="region" aria-label="Conversation scenarios">
        <div class="conv-card" data-conv="hospital">
          <h3>Hospital Appointment</h3>
          <p class="conv-sub">Book an appointment at the outpatient clinic.</p>
          <span class="chip level-tag">A2</span>
          <button class="btn btn-primary" id="conv-hospital">Start</button>
        </div>
        <div class="conv-card" data-conv="bakery">
          <h3>At the Bakery</h3>
          <p>Order bread and pastries.</p>
          <span class="chip level-tag">A1</span>
          <button class="btn btn-primary" id="conv-bakery">Start</button>
        </div>
        <div class="conv-card" data-conv="work-shift">
          <h3>Call in sick for a shift</h3>
          <p class="conv-sub">Tell your manager which shift you will miss and when you will call back.</p>
          <span class="chip level-tag">A2</span>
          <button class="btn btn-primary" id="conv-work-shift">Start</button>
        </div>
        <div class="conv-card" data-conv="station">
          <h3>Train Station</h3>
          <p>Ask about platforms and schedules.</p>
          <span class="chip level-tag">A1</span>
          <button class="btn btn-primary" id="conv-station">Start</button>
        </div>
      </div>
    </section>
  `);

  document.querySelectorAll('[id^="conv-"]').forEach((el) => {
    el.addEventListener('click', () => {
      const conv = el.id.replace('conv-', '');
      if (conv === 'station') router.navigate('game', { gameId: 'railway' });
      else router.navigate('game', { gameId: 'service-desk', convId: el.id });
    });
  });
}
