import { FIRST_FOOD_CROSSWORD } from '../games/crossword';
import { MILK_NEXT_DAY_TASK } from '../content/first-food';
import { activeProfileId } from '../data/profile';
import { get, getAll } from '../data/storage';
import { firstSessionStage } from '../learning/first-session';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { esc, type SkillMastery } from '../types';

interface ReviewEvidence {
  profileId?: string;
  taskId?: string;
  source?: string;
  outcome?: string;
  occurredAt?: number;
}

export async function renderWalkthrough(router: Router): Promise<void> {
  const route = router.state;
  const profile = activeProfileId();
  if (profile === 'guest') {
    updateMainContent(`
      <section class="screen" aria-labelledby="tour-title">
        <h1 id="tour-title">Your first session</h1>
        <p>Learn four food words, use them in Crossword, then try a different request when Review is due.</p>
        <p>Choose a name or start as a guest. Progress stays on this device.</p>
        <button type="button" class="btn btn-primary" id="tour-onboard">Set up this device</button>
      </section>`);
    document.getElementById('tour-onboard')?.addEventListener('click', () => router.navigate('onboarding', { mode: 'walkthrough' }));
    return;
  }

  updateMainContent('<p role="status">Opening your first session…</p>');
  const crosswordKey = `crossword:${profile}:${FIRST_FOOD_CROSSWORD.id}`;
  try {
    const [lesson, crossword, request, mastery, attempts] = await Promise.all([
      get<{ status: string }>('preferences', `profile:${profile}:lesson_00D-A`),
      get('attempts', crosswordKey),
      get<ReviewEvidence>('attempts', `${crosswordKey}:first-milk-request`),
      get<SkillMastery>('mastery', [profile, MILK_NEXT_DAY_TASK.id, 'writing']),
      getAll<ReviewEvidence>('attempts'),
    ]);
    if (router.state !== route || activeProfileId() !== profile) return;
    const lessonComplete = lesson?.status === 'completed';
    const reviewed = !!request && attempts.some(attempt =>
      attempt.profileId === profile && attempt.taskId === MILK_NEXT_DAY_TASK.id &&
      attempt.source === 'review' && attempt.outcome === 'independent' &&
      (attempt.occurredAt ?? 0) >= (request.occurredAt ?? 0));
    const stage = firstSessionStage({
      lessonComplete, crosswordComplete: !!crossword, requestSaved: !!request, reviewed, nextReview: mastery?.nextReview,
    });
    const due = mastery ? new Date(mastery.nextReview).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
    const nextAction = {
      lesson: 'Open the first-food lesson',
      crossword: 'Open picture Crossword',
      waiting: 'Open Review',
      review: 'Start the milk review',
      complete: 'Continue learning',
    }[stage];

    updateMainContent(`
      <section class="screen" aria-labelledby="tour-title">
        <header class="screen-header">
          <h1 id="tour-title">Your first session</h1>
          <p>Hear it, try it, use it, then come back to remember it.</p>
        </header>
        <ol class="first-session-steps">
          <li class="card" ${stage === 'lesson' ? 'aria-current="step"' : ''}>
            <h2>Learn your first food words</h2>
            <p>Play the examples for water, milk, bread and fish. Watch the short explanation, say a phrase, and replay your take if you record. Finish with the written check.</p>
            ${lessonComplete ? '<p>Written lesson completed.</p>' : ''}
          </li>
          <li class="card" ${stage === 'crossword' ? 'aria-current="step"' : ''}>
            <h2>Use the words in picture Crossword</h2>
            <p>Tap a picture clue, type one letter per square and check the grid. Then ask for a bottle of milk at the counter. You can type or practise with a local recording.</p>
            ${request ? '<p>Counter request saved.</p>' : crossword ? '<p>Grid solved. Finish the counter request to schedule review.</p>' : ''}
          </li>
          <li class="card" ${stage === 'waiting' || stage === 'review' ? 'aria-current="step"' : ''}>
            <h2>Come back for a different request</h2>
            <p>${reviewed ? 'You completed the changed request independently.' : stage === 'review' ? 'Your milk practice is ready. Try the new café request on your own.' : stage === 'waiting' && due ? `Your next practice is due ${esc(due)}. You can use the rest of Spreek in the meantime.` : 'Review will schedule a new café request after you save your first order.'}</p>
          </li>
        </ol>
        <button type="button" class="btn btn-primary" id="tour-next">${nextAction}</button>
        <button type="button" class="btn btn-outline" data-screen="today">Back to Today</button>
        <details class="card">
          <summary>Explore more of Spreek</summary>
          <p>Use Vocabulary to find and save words, Explore to practise in places around town, and Progress to see what you’ve shown independently. Assessment is optional.</p>
          <button type="button" class="btn btn-outline" data-screen="vocabulary">Vocabulary</button>
          <button type="button" class="btn btn-outline" data-screen="explore">Explore</button>
          <button type="button" class="btn btn-outline" data-screen="progress">Progress</button>
          <button type="button" class="btn btn-outline" data-screen="assessment">Assessment</button>
        </details>
      </section>`);
    document.getElementById('tour-next')?.addEventListener('click', () => {
      if (stage === 'lesson') router.navigate('lesson', { lessonId: '00D-A' });
      else if (stage === 'crossword') router.navigate('game', { gameId: 'crossword', versionId: FIRST_FOOD_CROSSWORD.id });
      else if (stage === 'complete') router.navigate('learn');
      else router.navigate('review', stage === 'review' ? { mode: 'first-session' } : undefined);
    });
  } catch {
    if (router.state !== route || activeProfileId() !== profile) return;
    updateMainContent('<section class="screen"><h1>Your first session</h1><p role="alert">Could not load your saved progress.</p><button type="button" class="btn btn-primary" data-screen="walkthrough">Try again</button></section>');
  }
}
