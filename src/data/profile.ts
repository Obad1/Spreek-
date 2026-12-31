let profileId = 'guest';

export function activeProfileId(): string {
  return profileId;
}

export function selectProfile(id: string): void {
  profileId = id;
  try { localStorage.setItem('spreek-active-profile', id); } catch { /* Current tab can still use the profile. */ }
}

export function profileKey(key: string): string {
  return `profile:${profileId}:${key}`;
}
