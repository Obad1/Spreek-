/// <reference types="vite/client" />
// src/app.ts — §6.1 single bootstrap
// Validate env/cache/storage → router → view

import './styles/main.css';
import { AppState, esc, Lesson, ScreenName } from './types';
import { createRouter, Router } from './router';
import { renderShell, updateMainContent, showToast } from './ui/shell';
import { selectProfile } from './data/profile';
import { stop } from './media/audio';
import { initStorage, getAll } from './data/storage';
import { initAccessibility } from './accessibility/a11y';
import { renderWelcome } from './screens/welcome';
import { renderToday } from './screens/today';
import { renderLearn } from './screens/learn';
import { renderCoursePreview } from './screens/course-preview';
import { renderExploreScreen } from './screens/explore';
import { renderConversationsScreen } from './screens/conversations';
import { renderLessonScreen } from './screens/lesson';
import { getLesson } from './content/lessons';
import { renderGameScreen } from './screens/game';
import { renderGamesScreen } from './screens/games';
import { renderVocabularyScreen } from './screens/vocabulary';
import { renderReviewScreen } from './screens/review';
import { renderProgressScreen } from './screens/progress';
import { renderAssessmentScreen } from './screens/assessment';
import { renderSettingsScreen } from './screens/settings';
import { renderOnboardingScreen } from './screens/onboarding';

export interface SpreekApp {
  state: AppState;
  router: Router;
  destroy: () => void;
}

let appInstance: SpreekApp | null = null;

export async function bootstrap(rootEl: HTMLElement): Promise<SpreekApp> {
  // 1. Initialize storage (IndexedDB) before rendering
  await initStorage();

  // 2. Initialize accessibility (focus manager, reduced motion, announcements)
  initAccessibility();

  // 3. Create router
  const router = createRouter();

  // 4. Subscribe to router state changes and render the appropriate screen
  const unsubscribe = router.subscribe((state: AppState) => {
    stop();
    void renderScreen(rootEl, state, router).then(() => {
      if (router.state !== state) return;
      const main = rootEl.querySelector<HTMLElement>('#app-main');
      const target = main?.querySelector<HTMLElement>('h1') ?? main;
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    });
  });

  // 5. Determine initial screen (profiles persisted → welcome, else onboarding)
  const profiles = await getAll<{ id: string; createdAt: number }>('profiles');
  const latest = profiles.sort((a, b) => b.createdAt - a.createdAt)[0];
  const previous = profiles.find((profile) => profile.id === localStorage.getItem('spreek-active-profile'));
  if (previous || latest) selectProfile((previous ?? latest).id);
  const initialState: AppState = {
    screen: profiles.length > 0 ? 'welcome' : 'onboarding',
    filter: 'all',
  };

  // 6. Render the app shell once (header, nav, #app-main, bottom nav)
  renderShell(rootEl, initialState, router);

  // 7. Initial render — first launch shows onboarding
  router.restore(initialState.screen);

  if (import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.register('/sw.js').then((registration) => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            showToast('Update available. Close all Spreek tabs and reopen to apply it.');
          }
        });
      });
    }).catch(() => {
      // Offline startup and course navigation do not depend on update checks.
    });
  }

  const app: SpreekApp = {
    state: initialState,
    router,
    destroy: () => {
      unsubscribe();
      rootEl.innerHTML = '';
      appInstance = null;
    },
  };

  appInstance = app;
  return app;
}

async function renderScreen(rootEl: HTMLElement, state: AppState, router: Router): Promise<void> {
  try {
    switch (state.screen) {
      case 'welcome':
        renderWelcome(router);
        break;
      case 'onboarding':
        renderOnboardingScreen(router);
        break;
      case 'today':
        renderToday(router);
        break;
      case 'course-preview':
        renderCoursePreview();
        break;
      case 'learn':
        await renderLearn(router);
        break;
      case 'lesson': {
        const lessonId = state.lessonId || '00A-A';
        const lesson = getLesson(lessonId);
        if (lesson?.reviewStatus === 'draft' && state.mode !== 'preview') {
          updateMainContent(`
            <section class="screen" aria-labelledby="draft-title">
              <h1 id="draft-title">Lesson awaiting review</h1>
              <p>Preview this lesson for practice. Preview answers do not count toward course progress.</p>
              <button type="button" class="btn btn-primary" id="preview-lesson">Open lesson preview</button>
              <button type="button" class="btn btn-outline" data-screen="learn">Back to course</button>
            </section>
          `);
          document.getElementById('preview-lesson')?.addEventListener('click', () => {
            router.navigate('lesson', { lessonId, mode: 'preview' });
          });
        } else if (lesson) {
          renderLessonScreen(lesson, router, state);
        } else {
          updateMainContent(`
            <section class="screen" aria-labelledby="missing-lesson-title">
              <h1 id="missing-lesson-title">Lesson unavailable</h1>
              <p>Choose a lesson from the course.</p>
              <button type="button" class="btn btn-outline" data-screen="learn">Back to course</button>
            </section>
          `);
        }
        break;
      }
      case 'game': {
        const gameId = state.gameId || 'market-basket';
        renderGameScreen(gameId, router, state);
        break;
      }
      case 'games':
        renderGamesScreen(router);
        break;
      case 'vocabulary':
        renderVocabularyScreen(router);
        break;
      case 'review':
        renderReviewScreen(router);
        break;
      case 'settings':
        renderSettingsScreen(router);
        break;
      case 'explore':
        renderExploreScreen(router);
        break;
      case 'conversations':
        renderConversationsScreen(router);
        break;
      case 'assessment':
        renderAssessmentScreen(router, state.mode);
        break;
      case 'progress':
        renderProgressScreen(router);
        break;
      case 'offline':
      default:
        updateMainContent(`
          <section class="screen-placeholder offline-screen" aria-live="polite">
            <h2>You're offline</h2>
            <p>Saved lessons and games are ready to use without a connection.</p>
            <button class="btn btn-primary" onclick="window.routerNavigate('today')">Back to Today</button>
          </section>
        `);
        break;
    }
  } catch (err) {
    console.error(`[app] error rendering ${state.screen}:`, err);
    updateMainContent(`
      <section class="screen-placeholder" role="alert" style="color:#9F3630;">
        <strong>Error loading ${esc(state.screen)}.</strong>
        <button class="btn btn-primary" onclick="window.routerNavigate('today')">Back to Today</button>
      </section>
    `);
  }
}

// Expose for inline handlers
(window as any).routerNavigate = (screen: string) => {
  const app = getApp();
  if (app && app.router) {
    app.router.navigate(screen as ScreenName);
  }
};

export function getApp(): SpreekApp | null {
  return appInstance;
}

// Auto-bootstrap when DOM is ready
if (typeof document !== 'undefined' && document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('app');
    if (root) {
      try {
        await bootstrap(root);
      } catch (err) {
        console.error('Spreek bootstrap failed:', err);
        root.innerHTML = `<div role="alert" style="padding:2rem; color:#9F3630; background:#FDF3E2; border:1px solid #B9B0A0; border-radius:16px; max-width:440px; margin:2rem auto; text-align:center;">
          <strong>Spreek could not start.</strong>
          <button onclick="location.reload()" style="margin-top:1rem; padding:0.5rem 1rem; background:#163C4A; color:#fff; border:none; border-radius:8px; cursor:pointer;">Try again</button>
        </div>`;
      }
    }
  });
} else if (typeof document !== 'undefined') {
  const root = document.getElementById('app');
  if (root) {
    void bootstrap(root);
  }
}
