// src/content/challenges.ts — §3.4 Question variety engine
// Draws real challenges from authored lesson content (no hardcoded placeholder pools).
import { LESSONS } from './lessons';
import { LessonTask } from '../types';

export interface Challenge {
  id: string;
  prompt: string;
  accepted: string[];
  hint: string;
  skill: string;
  level: string;
}

function normSkill(skill: string): string {
  return skill.toLowerCase();
}

function challengesForSkill(skill: string): Challenge[] {
  const out: Challenge[] = [];
  const target = normSkill(skill);
  for (const lesson of Object.values(LESSONS)) {
    for (const task of lesson.tasks) {
      if (normSkill(task.skill) === target) {
        out.push({
          id: task.id,
          prompt: task.prompt,
          accepted: task.accepted,
          hint: task.hint,
          skill: task.skill,
          level: lesson.level,
        });
      }
    }
  }
  return out;
}

export function getChallenges(skill: string, level?: string): Challenge[] {
  let pool = challengesForSkill(skill);
  if (level) {
    pool = pool.filter((c) => c.level === level);
  }
  return pool;
}

export function getRandomChallenge(skill: string, level?: string): Challenge | null {
  const pool = getChallenges(skill, level);
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}
