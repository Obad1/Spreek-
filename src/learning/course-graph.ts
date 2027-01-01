// src/learning/course-graph.ts — §3.1 Curriculum graph, prereq DAG, lesson selection
// Prerequisite-aware lesson selection and path resolution

import { Lesson } from '../types';

export interface CourseModule {
  id: string;
  level: string;
  title: string;
  lessonIds: string[];
  prerequisiteIds: string[];
}

export interface CourseGraph {
  modules: CourseModule[];
  lessons: Map<string, Lesson>;
}

export function buildCourseGraph(
  modules: CourseModule[],
  lessons: Map<string, Lesson>
): CourseGraph {
  return { modules, lessons };
}

export function getLessonPrereqs(
  lessonId: string,
  lessons: Map<string, Lesson>
): string[] {
  const lesson = lessons.get(lessonId);
  if (!lesson) return [];
  return lesson.prereqs || [];
}

export function isLessonUnlocked(
  lessonId: string,
  lessons: Map<string, Lesson>,
  completedLessonIds: Set<string>
): boolean {
  const lesson = lessons.get(lessonId);
  if (!lesson) return false;
  if (lesson.prereqs) {
    return lesson.prereqs.every((p) => completedLessonIds.has(p));
  }
  return true;
}

export function getNextLesson(
  lessonIds: string[],
  completedLessonIds: Set<string>,
  lessons: Map<string, Lesson>
): string | null {
  for (const id of lessonIds) {
    if (completedLessonIds.has(id) || lessons.get(id)?.reviewStatus === 'draft') continue;
    if (isLessonUnlocked(id, lessons, completedLessonIds)) return id;
  }
  return null;
}

export function getModuleForLevel(modules: CourseModule[], level: string): CourseModule | undefined {
  return modules.find((m) => m.level === level);
}

export function filterLessonsByLevel(
  lessons: Map<string, Lesson>,
  level: string
): Lesson[] {
  return Array.from(lessons.values()).filter((l) => l.level === level);
}
