export interface FirstSessionEvidence {
  lessonComplete: boolean;
  crosswordComplete: boolean;
  requestSaved: boolean;
  reviewed: boolean;
  nextReview?: number;
}

export function firstSessionStage(evidence: FirstSessionEvidence, now = Date.now()) {
  if (!evidence.lessonComplete) return 'lesson';
  if (!evidence.crosswordComplete || !evidence.requestSaved) return 'crossword';
  if (evidence.reviewed) return 'complete';
  return evidence.nextReview !== undefined && evidence.nextReview <= now ? 'review' : 'waiting';
}
