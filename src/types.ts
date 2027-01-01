// Core types shared across the Spreek learning world.
// Section 6.1 — shared source of truth; do not derive IDs from translated labels.

export type Locale = 'nl' | 'en';

export type ScreenName =
  | 'welcome'
  | 'onboarding'
  | 'today'
  | 'learn'
  | 'lesson'
  | 'explore'
  | 'games'
  | 'game'
  | 'conversations'
  | 'vocabulary'
  | 'review'
  | 'walkthrough'
  | 'course-preview'
  | 'progress'
  | 'assessment'
  | 'settings'
  | 'offline';

export interface ContentVersion {
  version: string;
  updatedAt: string; // ISO-8601 UTC
}

/** A vocabulary entry — one per lemma. Content/nl/v1/dictionary.json */
export interface DictionaryEntry {
  id: string;            // stable id, never derived from label
  nl: string;            // Dutch form incl. article where applicable
  en: string;
  article?: string;      // de / het / '' for uncountable
  lemma: string;
  plural?: string;       // '' for uncountable nouns (milk, tea)
  topic: string;
  level: 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  skill: string;
  example?: string;      // Dutch example sentence
  translation?: string;  // English gloss
  accepted?: string[];   // accepted orthographic variants
  audioId?: string;
  imageId?: string;
  reviewStatus: 'draft' | 'in-review' | 'approved' | 'published' | 'retired';
}

/** A grammar rule — one per skill. Content/nl/v1/grammar.json */
export interface GrammarRecord {
  id: string;
  title: string;
  level: string;
  rule: string;
  explanation: string;
  examples: string[];
  mistake?: string;      // clearly incorrect example
  correction?: string;
  prerequisites: string[];
  practice: Array<{ q: string; accepted: string[]; hint: string }>;
  reviewStatus: 'draft' | 'in-review' | 'approved' | 'published' | 'retired';
}

/** A conversation scenario — §5.6, §11B. Content/nl/v1/conversations.json */
export interface ConversationTurn {
  speaker: 'Learner' | 'Receptionist' | 'Chef' | 'Host' | 'Clerk';
  dutch: string;
  meaning: string;
  expected: string[];
  hint: string;
  outcome: string;
  required: string[];    // slots that must be communicated by the learner
}

export interface ConversationScenario {
  id: string;
  category: string;
  title: string;
  goal: string;
  level: string;
  turns: ConversationTurn[];
  outcome?: string;
}

/** A lesson task — one teach/practice task. */
export interface LessonTask {
  id: string;            // lessonId + '-' + index
  lessonId: string;
  type: 'introduce' | 'guide' | 'remove' | 'demonstrate' | 'apply';
  exerciseType: 'audio' | 'picture' | 'recall' | 'sentence' | 'writing' | 'reading' | 'object';
  prompt: string;
  accepted: string[];
  hint: string;
  model: string;
  reason?: string;        // why correct (optional)
  signal: 'recognition' | 'recalled' | 'retained' | 'usedInContext';
  skill: string;
  unseen?: boolean;      // first-time independent production
}

/** A lesson — modules 00A..00D, 01..40 per Appendix A. */
export interface Lesson {
  reviewStatus?: 'draft';
  id: string;            // module + '-' + type ('A' | 'B')
  module: string;
  type: 'A' | 'B';
  title: string;
  level: string;
  goal: string;
  scene?: Array<{ speaker: string; text: string }>;  // §Appendix A original script lines
  teach: string;
  tasks: LessonTask[];
  game: string;          // game id for extended task
  check?: { q: string; accepted: string[]; hint: string };
  prereqs?: string[];    // prerequisite lesson IDs (course-graph §3.1)
  requiredTaskIds?: string[]; // task IDs that must pass for lesson completion (BUG-04)
}

/** A module — canonical module map per Appendix A. */
export interface Module {
  id: string;
  title: string;
  level: string;
  goal: string;
  game: string;
  available: boolean;    // false = planned / not yet released
}

/** Learner attempt — §3.6, §6.3 IndexedDB attempts store */
export interface Attempt {
  id: string;            // unique attemptId
  ts: number;            // epoch ms
  skillId: string;
  lessonId?: string;
  gameId?: string;
  type: 'lesson' | 'game' | 'conversation' | 'assessment';
  outcome: 'independent' | 'assisted' | 'miss';
  score: number;
  signal: string;
  hintUsed: boolean;
  readingSupported: boolean;
}

/** Skill mastery — §3.6 spaced retrieval. IndexedDB mastery store */
export interface SkillMastery {
  id: string;
  skillId: string;       // the skill this mastery tracks
  name: string;
  module: string;
  type: string;
  signal: string;
  stage: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  nextReview: number;          // epoch ms, UTC
  independent: number;
  assisted: number;
  miss: number;
  consecutiveMisses?: number;
  lastAdvance: string;         // todayKey YYYY-MM-DD
}

/** Lesson status — §3.6, §7.2 QA-04 */
export type LessonStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'review-due'
  | 'retained'
  | 'applied';

/** Game attempt/result — shared game engine contract §5.0 */
export interface GameResult {
  gameId: string;
  versionId: string;
  score: number;             // 0-100
  independent: number;
  assisted: number;
  miss: number;
  recalled: number;
  retained: number;
  total: number;
  nextReview: number;
}

/** Assessment item — held-back or checkpoint item */
export interface AssessmentItem {
  id: string;
  assessmentId: string;
  formId: string;
  skillId: string;
  taskType: string;
  prompt: string;
  accepted: string[];
  hint: string;
  model: string;
}

/** Assessment attempt result — §3.7 */
export interface AssessmentAttempt {
  assessmentId: string;
  formId: string;
  profileId: string;
  score: number;         // 0-100
  total: number;
  independent: number;   // independent correct score
  assisted: number;      // assisted score
  miss: number;
  skillResults: Array<{ skillId: string; score: number }>;
  completedAt: number;
}

/** Assessment blueprint — held-back item arrangement */
export interface AssessmentBlueprint {
  assessmentId: string;
  level: string;
  targetDescriptors: string[];
  taskIds: string[];
  requiredSkills: string[];
  timePolicy: string;
  scoreInterpretation: string;
}

/** Learner profile — persisted to IndexedDB so reload resumes (§6.3, P0). */
export interface Profile {
  id: string;
  name: string;
  level: 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  goal?: string;
  durationMinutes?: number;
  isGuest?: boolean;
  createdAt: number;
}

/** UI state */
export interface AppState {
  mode?: string;
  screen: ScreenName;
  lessonId?: string;
  gameId?: string;
  versionId?: string;
  convId?: string;
  filter: string;
}

/** Accessibility preferences */
export interface UserSettings {
  reducedMotion: boolean;
  transcriptDefault: boolean;
  duration: number;          // min/day
  lang: Locale;
}

export const PREFIX = 'spreek_';
export const DAY_MS = 86400000;
export const KB_VERSION = 1;

export const INTERVALS_DAYS = [1, 3, 7, 14, 30, 60] as const;

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function norm(s: string): string {
  return String(s === '' || s == null ? '' : s)
    .toLowerCase()
    .replace(/[.,?!;:'"\(\)]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchAnswer(input: string, accepted: string[]): { ok: boolean; matched?: string } {
  const n = norm(input);
  if (n === '') return { ok: false };
  for (const acc of accepted) {
    const na = norm(acc);
    if (na === '') continue;
    if (n === na) return { ok: true, matched: acc };
  }
  return { ok: false };
}

export function esc(t: string): string {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
}

export function fmtDate(ms: number | null): string {
  if (!ms) return '—';
  return new Date(ms).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
