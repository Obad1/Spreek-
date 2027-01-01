let profileId = 'guest';

export function activeProfileId(): string {
  return profileId;
}

export function selectProfile(id: string): void {
  profileId = id;
  try { localStorage.setItem('spreek-active-profile', id); } catch { /* Current tab can still use the profile. */ }
}

export function profileKey(key: string): string {
  return `${learnerPrefix(profileId)}${key}`;
}

function learnerPrefix(id: string): string {
  return `profile:${id}:`;
}

export function learnerLocalData(id: string): Record<string, string> {
  const prefix = learnerPrefix(id);
  return Object.fromEntries(Object.keys(localStorage).filter((key) => key.startsWith(prefix))
    .map((key) => [key, localStorage.getItem(key) ?? '']));
}

export function clearLearnerLocalData(id: string): void {
  for (const key of Object.keys(learnerLocalData(id))) localStorage.removeItem(key);
  if (localStorage.getItem('spreek-active-profile') === id) localStorage.removeItem('spreek-active-profile');
  if (profileId === id) profileId = 'guest';
}
