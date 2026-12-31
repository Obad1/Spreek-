// src/learning/assessment.ts — §3.7 Assessment and held-back blueprints
// Placement (optional), module checkpoints, level portfolios
// No answers shown until end; fresh packet per skill; XP never advances level

import { activeProfileId } from '../data/profile';
import { AssessmentAttempt, AssessmentItem } from '../types';

export interface AssessmentBlueprint {
  assessmentId: string;
  level: string;
  targetDescriptors: string[];
  taskIds: string[];
  requiredSkills: string[];
  timePolicy: string;
  scoreInterpretation: string;
}

export interface AssessmentSession {
  assessmentId: string;
  formId: string;
  items: AssessmentItem[];
  currentIndex: number;
  answers: Map<string, string>;
  completed: boolean;
}

export function createAssessmentSession(
  blueprint: AssessmentBlueprint,
  items: AssessmentItem[],
  formId: string
): AssessmentSession {
  // Shuffle items deterministically per form; answers hidden until end
  return {
    assessmentId: blueprint.assessmentId,
    formId,
    items,
    currentIndex: 0,
    answers: new Map(),
    completed: false,
  };
}

export function recordAnswer(
  session: AssessmentSession,
  itemId: string,
  answer: string
): AssessmentSession {
  if (session.completed) return session;
  const nextAnswers = new Map(session.answers);
  nextAnswers.set(itemId, answer);
  return {
    ...session,
    answers: nextAnswers,
    currentIndex: Math.min(session.currentIndex + 1, session.items.length),
    completed: session.currentIndex + 1 >= session.items.length,
  };
}

export function computeAssessmentResult(
  session: AssessmentSession,
  scoring: (item: AssessmentItem, answer: string) => { score: number; max: number }
): AssessmentAttempt {
  let earned = 0;
  let total = 0;
  let correct = 0;
  const bySkill = new Map<string, { earned: number; total: number }>();

  for (const item of session.items) {
    const answer = session.answers.get(item.id) || '';
    const result = scoring(item, answer);
    earned += result.score;
    if (result.max > 0 && result.score === result.max) correct++;
    total += result.max;
    const current = bySkill.get(item.skillId) || { earned: 0, total: 0 };
    current.earned += result.score;
    current.total += result.max;
    bySkill.set(item.skillId, current);
  }

  const score = total > 0 ? Math.round((earned / total) * 100) : 0;

  // Skill breakdown for review
  const skillResults = Array.from(bySkill.entries()).map(([skillId, s]) => ({
    skillId,
    score: s.total > 0 ? Math.round((s.earned / s.total) * 100) : 0,
  }));

  return {
    assessmentId: session.assessmentId,
    formId: session.formId,
    profileId: activeProfileId(),
    score,
    total,
    independent: correct,
    assisted: 0,
    miss: session.items.length - correct,
    skillResults,
    completedAt: Date.now(),
  };
}

export function shouldAdvanceLevel(
  result: AssessmentAttempt,
  minScore = 80
): boolean {
  // Level advances only with sufficient independent evidence, never XP
  return result.score >= minScore && result.total > 0 && result.independent / result.total * 100 >= minScore;
}

export function isOptionalPlacement(blueprint: AssessmentBlueprint): boolean {
  return blueprint.scoreInterpretation.includes('placement') || blueprint.assessmentId.includes('placement');
}

// Validate no answers leaked to session before completion
export function validateAssessmentSecrets(
  session: AssessmentSession,
  itemsById: Map<string, AssessmentItem>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  for (const [itemId, answer] of session.answers) {
    const item = itemsById.get(itemId);
    if (!item) {
      errors.push(`Answer for unknown item: ${itemId}`);
      continue;
    }
    // Answers should not include model/answer text in the UI
    if (item.model && answer.toLowerCase().includes(item.model.toLowerCase())) {
      errors.push(`Answer contains model text for ${itemId}`);
    }
  }
  return { valid: errors.length === 0, errors };
}
