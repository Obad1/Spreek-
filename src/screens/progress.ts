import { getLesson } from '../content/lessons';
import { getReviewTask } from '../content/review-tasks';
import { activeProfileId } from '../data/profile';
import { getAll } from '../data/storage';
import { Router } from '../router';
import { AssessmentAttempt, SkillMastery, esc } from '../types';
import { updateMainContent } from '../ui/shell';

type ProgressAttempt = Partial<AssessmentAttempt> & { lessonId?: string; modality?: string; outcome?: string };
const assessmentLabels: Record<string, string> = {
  'placement-a1': 'Placement sample', 'checkpoint-01': 'First foods checkpoint', 'portfolio-a1': 'Portfolio sample',
};

export async function renderProgressScreen(router: Router): Promise<void> {
  updateMainContent('<p role="status">Loading progress…</p>');
  const route = router.state;
  const profileId = activeProfileId();
  try {
    const [preferences, mastery, attempts] = await Promise.all([
      getAll<{ profileId?: string; status?: string; lessonId?: string }>('preferences'),
      getAll<SkillMastery & { profileId?: string }>('mastery'),
      getAll<ProgressAttempt>('attempts'),
    ]);
    if (router.state !== route || activeProfileId() !== profileId) return;
    const done = preferences.filter((item) => item.profileId === profileId && item.status === 'completed' && item.lessonId &&
      getLesson(item.lessonId) && getLesson(item.lessonId)?.reviewStatus !== 'draft');
    const tracked = mastery.filter((item) => item.profileId === profileId && getReviewTask(item.skillId));
    const evidence = attempts.filter((attempt) => attempt.profileId === profileId &&
      (!attempt.lessonId || getLesson(attempt.lessonId)?.reviewStatus !== 'draft'));
    const assessments = evidence.filter((attempt) => attempt.assessmentId);
    const modalities = ['reading', 'listening', 'speaking', 'writing'].map((mode) => {
      const measured = evidence.filter((attempt) => attempt.modality === mode &&
        ['independent', 'assisted', 'miss'].includes(attempt.outcome ?? ''));
      const withoutHelp = measured.filter((attempt) => attempt.outcome === 'independent').length;
      const withHelp = measured.filter((attempt) => attempt.outcome === 'assisted').length;
      return { mode, text: measured.length ? `${withoutHelp} correct independently · ${withHelp} correct with help · ${measured.length - withoutHelp - withHelp} to practise` : 'No scored evidence yet' };
    });
    const due = tracked.filter((item) => item.nextReview <= Date.now()).length;
    const retained = tracked.filter((item) => item.stage >= 2).length;
    assessments.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
    updateMainContent(`
      <section class="screen progress-screen">
        <h1>Progress</h1>
        <p>${done.length} lessons completed</p>
        <h2>Skills</h2>
        <dl>${modalities.map(({ mode, text }) => `<dt>${mode[0].toUpperCase() + mode.slice(1)}</dt><dd>${text}</dd>`).join('')}</dl>
        <h2>Retention</h2>
        <p>${retained} items have passed at least two review intervals. ${due} due for review.</p>
        <h2>Assessment results</h2>
        ${assessments.length ? `<ul>${assessments.slice(0, 10).map((attempt) =>
          `<li>${esc(assessmentLabels[attempt.assessmentId ?? ''] ?? 'Assessment')} · ${attempt.score ?? 0}%</li>`).join('')}</ul>`
          : '<p>No assessments completed yet.</p>'}
        <button class="btn btn-outline" data-screen="review">Open Review</button>
      </section>
    `);
  } catch {
    if (router.state === route && activeProfileId() === profileId) updateMainContent('<p role="alert">Progress could not load. Open Progress to retry.</p>');
  }
}
