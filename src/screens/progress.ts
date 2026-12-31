import { activeProfileId } from '../data/profile';
import { getAll } from '../data/storage';
import { Router } from '../router';
import { AssessmentAttempt, SkillMastery, esc } from '../types';
import { updateMainContent } from '../ui/shell';

export async function renderProgressScreen(router: Router): Promise<void> {
  updateMainContent('<p role="status">Loading progress…</p>');
  const profileId = activeProfileId();
  try {
    const [preferences, mastery, attempts] = await Promise.all([
      getAll<{ profileId?: string; status?: string; lessonId?: string }>('preferences'),
      getAll<SkillMastery & { profileId?: string }>('mastery'),
      getAll<Partial<AssessmentAttempt>>('attempts'),
    ]);
    if (router.currentScreen() !== 'progress') return;
    const done = preferences.filter((item) => item.profileId === profileId && item.status === 'completed' && item.lessonId);
    const tracked = mastery.filter((item) => item.profileId === profileId);
    const assessments = attempts.filter((attempt) => attempt.profileId === profileId && attempt.assessmentId);
    assessments.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
    updateMainContent(`
      <section class="screen progress-screen">
        <h1>Progress</h1>
        <p>${done.length} lessons completed · ${tracked.length} writing items practised</p>
        <h2>Assessment results</h2>
        ${assessments.length ? `<ul>${assessments.slice(0, 10).map((attempt) =>
          `<li>${esc(attempt.assessmentId ?? '')} · ${attempt.score ?? 0}%</li>`).join('')}</ul>`
          : '<p>No assessments completed yet.</p>'}
        <button class="btn btn-outline" data-screen="review">Open Review</button>
      </section>
    `);
  } catch {
    if (router.currentScreen() === 'progress') updateMainContent('<p role="alert">Progress could not load. Open Progress to retry.</p>');
  }
}
