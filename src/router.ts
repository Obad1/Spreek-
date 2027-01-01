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
  restore: (fallback: ScreenName) => void;
  goBack: () => void;
  handleLinkClick: (event: MouseEvent) => void;
  currentScreen: () => ScreenName;
  subscribe: (fn: (s: AppState) => void) => () => void;
}

const VALID_ROUTES: Set<ScreenName> = new Set([
  'welcome', 'onboarding', 'today', 'learn', 'lesson', 'explore', 'games', 'game',
  'conversations', 'vocabulary', 'review', 'progress', 'assessment',
  'settings', 'offline', 'course-preview',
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

    focusRoute(next);
  }

  function focusRoute(route: AppState): void {
    requestAnimationFrame(() => {
      if (state !== route) return;
      const heading = document.querySelector<HTMLElement>('#app-main h1');
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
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

  function restore(fallback: ScreenName): void {
    const [hash, query] = location.hash.slice(1).split('?');
    const path = location.pathname.slice(1);
    const screen = isValidScreen(hash) ? hash : isValidScreen(path) ? path : fallback;
    const params = new URLSearchParams(query);
    const next: AppState = { screen, filter: state.filter };
    for (const key of ['lessonId', 'gameId', 'versionId', 'mode', 'convId'] as const) {
      const value = params.get(key);
      if (value) next[key] = value;
    }
    state = next;
    listeners.forEach((fn) => fn(state));
  }

  window.addEventListener('popstate', () => {
    restore('today');
    focusRoute(state);
  });

  function screenToUrl(s: AppState): string {
    const params = new URLSearchParams();
    for (const key of ['lessonId', 'gameId', 'versionId', 'mode', 'convId'] as const) {
      const value = s[key];
      if (value) params.set(key, value);
    }
    return `#${s.screen}${params.size ? '?' + params : ''}`;
  }

  return {
    get state() { return state; },
    restore,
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
