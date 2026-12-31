// src/accessibility/a11y.ts — §6.5 Accessibility (WCAG 2.2 AA target)
// keyboard, reduced motion, announcements, focus management

export function initAccessibility(rootEl: HTMLElement): void {
  // Focus trap for modals handled in shell.ts
  // Reduced motion preference already in CSS tokens.css

  // Announce live region for game/feedback (polite, not rapid)
  const live = document.createElement('div');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  live.className = 'sr-only-live';
  live.style.position = 'absolute';
  live.style.width = '1px';
  live.style.height = '1px';
  live.style.padding = '0';
  live.style.margin = '-1px';
  live.style.overflow = 'hidden';
  live.style.clip = 'rect(0, 0, 0, 0)';
  live.style.whiteSpace = 'nowrap';
  live.style.border = '0';
  document.body.appendChild(live);

  (window as any).announce = (message: string) => {
    live.textContent = '';
    void live.offsetHeight; // force reflow
    live.textContent = message;
  };

  // Skip link injection
  const skip = document.createElement('a');
  skip.href = '#app-main';
  skip.textContent = 'Skip to main content';
  skip.className = 'skip-link';
  skip.addEventListener('click', (event) => {
    event.preventDefault();
    const main = rootEl.querySelector<HTMLElement>('#app-main');
    if (!main) return;
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  });
  document.body.insertBefore(skip, document.body.firstChild);

  // Document title management
  document.title = 'Spreek — Learn Dutch';
}

export function announce(message: string): void {
  (window as any).announce?.(message);
}

export function trapFocus(container: HTMLElement): () => void {
  const focusable = container.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  const handler = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    if (event.shiftKey) {
      if (document.activeElement === first) {
        event.preventDefault();
        last?.focus({ preventScroll: true });
      }
    } else {
      if (document.activeElement === last) {
        event.preventDefault();
        first?.focus({ preventScroll: true });
      }
    }
  };

  container.addEventListener('keydown', handler);
  first?.focus({ preventScroll: true });

  return () => {
    container.removeEventListener('keydown', handler);
  };
}
