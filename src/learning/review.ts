// src/learning/review.ts — §3.6 retention schedule and recommendation
// Due review queue, spaced repetition, skill-level recommendations

import { SkillMastery } from '../types';
export const DAILY_REVIEW_LIMIT = 30;

export interface ReviewQueueItem {
  skillId: string;
  mastery: SkillMastery;
  dueAt: number;
  priority: number; // higher = more urgent
}

export function buildReviewQueue(
  masteries: SkillMastery[],
  now = Date.now()
): ReviewQueueItem[] {
  const due = masteries.filter((item) => item.nextReview <= now);
  return due.map((m) => {
    const overdue = now - m.nextReview;
    const priority = m.stage >= 3 ? 2 : m.stage === 2 ? 1 : 0;
    const strength = Math.min(overdue / (86400000 * 14), 1); // 14-day overdue max priority boost
    return {
      skillId: m.skillId,
      mastery: m,
      dueAt: m.nextReview,
      priority: priority + strength * 0.5,
    };
  }).sort((a, b) => b.priority - a.priority);
}

export function suggestReviewPlan(
  queue: ReviewQueueItem[],
  maxItems = DAILY_REVIEW_LIMIT
): ReviewQueueItem[] {
  // Prioritize due items first, cap at maxItems
  return queue.slice(0, Math.min(maxItems, DAILY_REVIEW_LIMIT));
}

export function reviewRecommendation(
  mastery: SkillMastery,
  now = Date.now()
): string {
  const days = Math.floor((mastery.nextReview - now) / 86400000);
  if (days < 0) return `Review overdue by ${Math.abs(days)} day(s).`;
  if (days === 0) return 'Due for review today.';
  if (days === 1) return 'Due tomorrow.';
  return `Due in ${days} days.`;
}

export function skillStatusLabel(mastery: SkillMastery): string {
  if (mastery.stage === 0) return 'New';
  if (mastery.stage === 1) return 'Practising';
  if (mastery.stage === 2) return 'Remembered';
  return 'Ready to apply';
}

export interface ReviewAttempt {
  profileId: string;
  source?: string;
  occurredAt: number;
}

export function reviewsCompletedToday(attempts: ReviewAttempt[], profileId: string, now = new Date()): number {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return attempts.filter((attempt) => attempt.profileId === profileId && attempt.source === 'review' &&
    attempt.occurredAt >= start && attempt.occurredAt <= now.getTime()).length;
}
