// src/router.ts — §6.1 routes, focus, invalid link handling, guards

import { AppState, ScreenName } from './types';

export interface RouteParams {
  lessonId?: string;
  gameId?: string;
  versionId?: string;
  mode?: string;
  convId?: string;
  screen?: string;
}

export interface Router {
  state: AppState;
  navigate: (screen: ScreenName, params?: RouteParams) => void;
  goBack: () => void;
  handleLinkClick: (event: MouseEvent) => void;
  currentScreen: () => ScreenName;
  subscribe: (fn: (s: AppState) => void) => () => void;
}

const VALID_ROUTES: Set<ScreenName> = new Set([
  'welcome', 'onboarding', 'today', 'learn', 'lesson', 'explore', 'games', 'game',
  'conversations', 'vocabulary', 'review', 'progress', 'assessment',
  'settings', 'offline',
]);

function isValidScreen(screen: string): screen is ScreenName {
  return VALID_ROUTES.has(screen as ScreenName);
}

export function createRouter(): Router {
  let state: AppState = { screen: 'welcome', filter: 'all' };
  const listeners: Array<(s: AppState) => void> = [];

  function navigate(screen: ScreenName, params: RouteParams = {}): void {
    if (!isValidScreen(screen)) {
      console.warn(`[router] invalid screen: ${screen}, falling back to welcome`);
      screen = 'welcome';
    }

    const next: AppState = {
      screen,
      filter: state.filter,
      ...(params.lessonId ? { lessonId: params.lessonId } : {}),
      ...(params.gameId ? { gameId: params.gameId } : {}),
      ...(params.versionId ? { versionId: params.versionId } : {}),
      ...(params.mode ? { mode: params.mode } : {}),
      ...(params.convId ? { convId: params.convId } : {}),
    };

    state = next;

    // Update browser history without reload for SPA routes
    try {
      const url = screenToUrl(state);
      history.pushState(state, '', url);
    } catch {
      // SSR or non-browser environment — ignore
    }

    // Notify listeners (views re-render)
    listeners.forEach((fn) => fn(state));

    // Manage focus after navigation
    requestAnimationFrame(() => {
      const focusable = document.querySelector<HTMLElement>('[autofocus], button, [href], input');
      if (focusable && !document.body.contains(document.activeElement)) {
        focusable.focus({ preventScroll: true });
      }
    });
  }

  function goBack(): void {
    history.back();
  }

  function currentScreen(): ScreenName {
    return state.screen;
  }

  function handleLinkClick(event: MouseEvent): void {
    const anchor = event.target as HTMLAnchorElement;
    const href = anchor.getAttribute('href');
    if (!href) return;

    // Let external links and non-hash routes work normally
    if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }

    // Handle hash-based deep links
    const hash = href.replace(/^#/, '');
    if (hash && isValidScreen(hash)) {
      event.preventDefault();
      navigate(hash as ScreenName);
      return;
    }

    // Data-screen attribute navigation
    const dataScreen = anchor.getAttribute('data-screen');
    if (dataScreen && isValidScreen(dataScreen)) {
      event.preventDefault();
      navigate(dataScreen as ScreenName);
      return;
    }
  }

  // Listen to browser back/forward
  window.addEventListener('popstate', () => {
    const path = window.location.pathname + window.location.search + window.location.hash;
    const screen = urlToScreen(path);
    if (screen && screen !== state.screen) {
      state = { ...state, screen, filter: state.filter };
      listeners.forEach((fn) => fn(state));
    }
  });

  function urlToScreen(path: string): ScreenName | null {
    const hash = path.replace(/.*#/, '');
    if (hash && isValidScreen(hash)) return hash as ScreenName;
    const clean = path.replace(/\/$/, '').toLowerCase();
    const map: Record<string, ScreenName> = {
      '/': 'welcome',
      '/welcome': 'welcome',
      '/today': 'today',
      '/learn': 'learn',
      '/lesson': 'lesson',
      '/explore': 'explore',
      '/games': 'games',
      '/game': 'game',
      '/conversations': 'conversations',
      '/vocabulary': 'vocabulary',
      '/review': 'review',
      '/progress': 'progress',
      '/assessment': 'assessment',
      '/settings': 'settings',
      '/offline': 'offline',
    };
    const found = map[clean];
    return found ?? null;
  }

  function screenToUrl(s: AppState): string {
    return `#${s.screen}`;
  }

  return {
    state,
    navigate,
    goBack,
    handleLinkClick,
    currentScreen,
    // Expose for views to subscribe
    subscribe: (fn: (s: AppState) => void) => {
      listeners.push(fn);
      return () => {
        const i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
  };
}
