// src/ui/shell.ts — §6.1 UI shell, nav, modal, confirmations, QWERTY, audio player

import { AppState, ScreenName } from '../types';
import { Router } from '../router';

let currentScreenName: ScreenName = 'welcome';

export function renderShell(
  root: HTMLElement,
  state: AppState,
  router: Router
): void {
  currentScreenName = state.screen;

  root.innerHTML = `
    <div class="app-shell" data-screen="${state.screen}">
      <header class="app-header" role="banner">
        <div class="header-inner">
          <button class="nav-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="app-navigation">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
          <button class="app-brand" type="button" data-screen="today"><img src="/assets/icons/spreek-32.png" width="32" height="32" alt="">Spreek</button>
          <div class="header-actions">
            <button class="icon-btn" aria-label="Settings" data-screen="settings"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h6m4 0h6M4 12h10m4 0h2M4 18h3m4 0h9"/><circle cx="12" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="18" r="2"/></svg></button>
          </div>
        </div>
      </header>

      <nav id="app-navigation" class="app-nav" role="navigation" aria-label="Main navigation">
        <ul class="nav-list">
          <li><button class="nav-item${state.screen === 'today' ? ' active' : ''}" data-screen="today" aria-current="${state.screen === 'today' ? 'true' : 'false'}">Today</button></li>
          <li><button class="nav-item${state.screen === 'learn' ? ' active' : ''}" data-screen="learn" aria-current="${state.screen === 'learn' ? 'true' : 'false'}">Learn</button></li>
          <li><button class="nav-item${state.screen === 'explore' ? ' active' : ''}" data-screen="explore" aria-current="${state.screen === 'explore' ? 'true' : 'false'}">Explore</button></li>
          <li><button class="nav-item" data-screen="games">Games</button></li>
          <li><button class="nav-item" data-screen="review">Review</button></li>
          <li><button class="nav-item" data-screen="conversations">Conversations</button></li>
          <li><button class="nav-item" data-screen="assessment">Assessment</button></li>
          <li><button class="nav-item${state.screen === 'vocabulary' ? ' active' : ''}" data-screen="vocabulary" aria-current="${state.screen === 'vocabulary' ? 'true' : 'false'}">Vocabulary</button></li>
          <li><button class="nav-item${state.screen === 'settings' ? ' active' : ''}" data-screen="settings" aria-current="${state.screen === 'settings' ? 'true' : 'false'}">More</button></li>
        </ul>
      </nav>

      <main class="app-main" id="app-main" role="main">
        <!-- Screen content injected by router/view -->
        <section class="screen-placeholder" aria-live="polite">
          <p>Loading ${state.screen}...</p>
        </section>
      </main>

      <nav class="app-bottom-nav" role="navigation" aria-label="Bottom navigation">
        <ul class="bottom-list">
          <li><button class="bottom-item${state.screen === 'today' ? ' active' : ''}" data-screen="today" aria-current="${state.screen === 'today' ? 'true' : 'false'}">Today</button></li>
          <li><button class="bottom-item${state.screen === 'learn' ? ' active' : ''}" data-screen="learn" aria-current="${state.screen === 'learn' ? 'true' : 'false'}">Learn</button></li>
          <li><button class="bottom-item${state.screen === 'games' ? ' active' : ''}" data-screen="games" aria-current="${state.screen === 'games' ? 'true' : 'false'}">Games</button></li>
          <li><button class="bottom-item${state.screen === 'vocabulary' ? ' active' : ''}" data-screen="vocabulary" aria-current="${state.screen === 'vocabulary' ? 'true' : 'false'}">Vocabulary</button></li>
          <li><button class="bottom-item${state.screen === 'settings' ? ' active' : ''}" data-screen="settings" aria-current="${state.screen === 'settings' ? 'true' : 'false'}">More</button></li>
        </ul>
      </nav>
    </div>

    <div id="app-modal" class="modal-overlay" role="dialog" aria-modal="true" aria-hidden="true">
      <div class="modal-card"></div>
      <button class="modal-close" aria-label="Close modal">✕</button>
    </div>

    <div id="app-toast" role="status" aria-live="polite" class="toast"></div>
  `;

  const toggle = root.querySelector<HTMLButtonElement>('.nav-toggle')!;
  const nav = root.querySelector<HTMLElement>('#app-navigation')!;
  const mobile = window.matchMedia('(max-width: 1023px)');
  function showMenu(open: boolean, returnFocus = false): void {
    nav.classList.toggle('is-open', open);
    nav.inert = mobile.matches && !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (open) nav.querySelector('button')?.focus();
    else if (returnFocus) toggle.focus();
  }
  showMenu(false);
  toggle.onclick = () => showMenu(toggle.getAttribute('aria-expanded') !== 'true', true);
  mobile.addEventListener('change', () => showMenu(false));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') showMenu(false, true);
  });
  router.subscribe((next) => {
    showMenu(false);
    root.querySelectorAll<HTMLButtonElement>('nav button[data-screen]').forEach((button) => {
      const active = button.dataset.screen === next.screen;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  });

  // Wire up navigation clicks
  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const btn = target.closest<HTMLElement>('button[data-screen], a[data-screen]');
    if (btn) {
      event.preventDefault();
      const screen = btn.getAttribute('data-screen') as ScreenName;
      router.navigate(screen);
    }
  });
}

export function updateMainContent(html: string, title?: string): void {
  const main = document.getElementById('app-main');
  if (!main) return;
  main.innerHTML = html;
  if (title) {
    document.title = `${title} — Spreek`;
  }
}

export function showToast(message: string, durationMs = 3000): void {
  const toast = document.getElementById('app-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), durationMs);
}

export function openModal(html: string, onClose?: () => void): void {
  const overlay = document.getElementById('app-modal');
  const card = document.querySelector('.modal-card');
  const closeBtn = document.querySelector('.modal-close');
  if (!overlay || !card || !closeBtn) return;

  card.innerHTML = html;
  overlay.setAttribute('aria-hidden', 'false');
  overlay.classList.add('open');

  const handleClose = () => {
    overlay.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('open');
    card.innerHTML = '';
    closeBtn.removeEventListener('click', handleClose);
    overlay.removeEventListener('click', handleOverlayClick);
    document.removeEventListener('keydown', handleKeydown);
    if (onClose) onClose();
  };

  const handleOverlayClick = (event: MouseEvent) => {
    if (event.target === overlay) handleClose();
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') handleClose();
  };

  closeBtn.addEventListener('click', handleClose);
  overlay.addEventListener('click', handleOverlayClick);
  document.addEventListener('keydown', handleKeydown);
}

export function closeModal(): void {
  const overlay = document.getElementById('app-modal');
  const card = document.querySelector('.modal-card');
  if (!overlay || !card) return;
  overlay.setAttribute('aria-hidden', 'true');
  overlay.classList.remove('open');
  card.innerHTML = '';
}

export function qwertyKeyboard(
  onKey: (ch: string) => void,
  options: { accentRow?: boolean; showBackspace?: boolean; showEnter?: boolean } = {}
): HTMLElement {
  const kb = document.createElement('div');
  kb.className = 'qwerty-keyboard';
  kb.setAttribute('role', 'textbox');
  kb.setAttribute('aria-label', 'QWERTY keyboard');

  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ];

  const buildRow = (keys: string[]): HTMLElement => {
    const row = document.createElement('div');
    row.className = 'keyboard-row';
    keys.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'key';
      btn.textContent = ch;
      btn.addEventListener('click', () => onKey(ch));
      row.appendChild(btn);
    });
    return row;
  };

  rows.forEach((row) => kb.appendChild(buildRow(row)));

  if (options.accentRow !== false) {
    const accents = ['é', 'è', 'ë', 'ï', 'ö', 'ü', 'á', 'à', 'ó', 'ĳ', "'", '-'];
    kb.appendChild(buildRow(accents));
  }

  if (options.showBackspace !== false) {
    const bs = document.createElement('button');
    bs.type = 'button';
    bs.className = 'key key-backspace';
    bs.textContent = '⌫';
    bs.addEventListener('click', () => onKey('BACKSPACE'));
    kb.appendChild(bs);
  }

  if (options.showEnter !== false) {
    const enter = document.createElement('button');
    enter.type = 'button';
    enter.className = 'key key-enter';
    enter.textContent = 'Enter';
    enter.addEventListener('click', () => onKey('ENTER'));
    kb.appendChild(enter);
  }

  return kb;
}
