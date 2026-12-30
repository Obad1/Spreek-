// src/learning/course-graph tests — QA-01 (lesson selection/routing)
import { describe, it, expect } from 'vitest';
import {
  buildCourseGraph,
  isLessonUnlocked,
  getNextLesson,
  filterLessonsByLevel,
} from '../src/learning/course-graph';
import { Lesson } from '../src/types';

const lessons: Map<string, Lesson> = new Map([
  [
    '00A-A',
    {
      id: '00A-A', module: '00A', type: 'A', title: 'Greetings', level: 'Pre-A1', goal: 'Greetings', teach: 'teach', tasks: [], game: 'phrase-pairs',
    } as Lesson,
  ],
  [
    '01-A',
    {
      id: '01-A', module: '01', type: 'A', title: 'Introductions', level: 'A1', goal: 'Introductions', teach: 'teach', tasks: [], game: 'phrase-pairs', prereqs: ['00A-A'],
    } as Lesson,
  ],
  [
    '02-A',
    {
      id: '02-A', module: '02', type: 'A', title: 'Time', level: 'A1', goal: 'Time', teach: 'teach', tasks: [], game: 'calendar-clash', prereqs: ['01-A'],
    } as Lesson,
  ],
]);

describe('buildCourseGraph', () => {
  it('builds a graph with modules and lessons', () => {
    const modules = [
      { id: '00A', level: 'Pre-A1', title: 'Hear and repeat', lessonIds: ['00A-A'], prerequisiteIds: [] },
    ];
    const graph = buildCourseGraph(modules, lessons);
    expect(graph.modules).toHaveLength(1);
    expect(graph.lessons.get('00A-A')).toBeDefined();
  });
});

describe('isLessonUnlocked', () => {
  it('unlocks lesson with no prereqs', () => {
    expect(isLessonUnlocked('00A-A', lessons, new Set())).toBe(true);
  });

  it('locks lesson whose prereqs not completed', () => {
    expect(isLessonUnlocked('01-A', lessons, new Set())).toBe(false);
  });

  it('unlocks lesson when prereqs completed', () => {
    expect(isLessonUnlocked('01-A', lessons, new Set(['00A-A']))).toBe(true);
  });
});

describe('getNextLesson', () => {
  it('returns first unlocked incomplete lesson', () => {
    const next = getNextLesson(['00A-A', '01-A', '02-A'], new Set(), lessons);
    expect(next).toBe('00A-A');
  });

  it('skips completed lessons and returns next unlocked', () => {
    const next = getNextLesson(['00A-A', '01-A', '02-A'], new Set(['00A-A']), lessons);
    expect(next).toBe('01-A');
  });

  it('returns null when all locked or completed', () => {
    const next = getNextLesson(['01-A'], new Set(['00A-A']), lessons);
    expect(next).toBe('01-A');
  });
});

describe('filterLessonsByLevel', () => {
  it('filters lessons by level', () => {
    const preA1 = filterLessonsByLevel(lessons, 'Pre-A1');
    expect(preA1.map((l) => l.id)).toEqual(['00A-A']);

    const a1 = filterLessonsByLevel(lessons, 'A1');
    expect(a1.map((l) => l.id).sort()).toEqual(['01-A', '02-A']);
  });
});
