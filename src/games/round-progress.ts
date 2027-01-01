import { profileKey } from '../data/profile';

export function roundProgress(game: string, slots: Record<string, unknown>, fields: readonly string[]) {
  const key = profileKey(`game-round:v1:${game}`);
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Record<string, unknown> | null;
    if (saved) {
      for (const field of fields) {
        if (Object.hasOwn(saved, field)) slots[field] = saved[field];
      }
    }
  } catch { /* A damaged snapshot leaves the default round usable. */ }

  return {
    save(): void {
      try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(fields.map(field => [field, slots[field]])))); }
      catch { /* The current tab can still play. */ }
    },
    reset(): void {
      try { localStorage.removeItem(key); }
      catch { /* The current tab can still replay. */ }
    },
  };
}
