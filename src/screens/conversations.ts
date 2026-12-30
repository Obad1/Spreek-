// src/screens/conversations.ts — Conversations screen

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { announce } from '../accessibility/a11y';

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
      announce(`Started conversation: ${conv}.`);
    });
  });
}
