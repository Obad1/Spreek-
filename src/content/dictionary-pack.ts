import { COURSE_VOCABULARY } from './vocabulary';
import { get, put } from '../data/storage';
import type { Sense } from './dictionary-search';

const previousPackIds = ['dictionary-town-v2', 'dictionary-town-v1'];
const packId = 'dictionary-town-v3';
const packUrl = '/dictionary/town-v3.json';

interface PackMetadata {
  url: string;
  sizeBytes: number;
  sha256: string;
  entries: number;
}

export async function dictionaryPackMetadata(): Promise<PackMetadata> {
  const response = await fetch('/dictionary/manifest.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Dictionary manifest unavailable');
  const manifest: PackMetadata = await response.json();
  if (manifest.url !== packUrl || !Number.isSafeInteger(manifest.sizeBytes) || manifest.sizeBytes < 1 ||
      manifest.sizeBytes > 2_000_000 || !/^[a-f0-9]{64}$/.test(manifest.sha256) ||
      !Number.isSafeInteger(manifest.entries) || manifest.entries < 1) {
    throw new Error('Invalid dictionary manifest');
  }
  return manifest;
}

export function validateDictionaryEntries(value: unknown): Sense[] {
  const ids = new Set(COURSE_VOCABULARY.map(entry => entry.id));
  const fields = ['id', 'word', 'english', 'plural', 'example', 'translation', 'module', 'status', 'provenance'];
  if (!Array.isArray(value) || value.length === 0) throw new Error('Empty dictionary pack');
  for (const row of value) {
    if (!row || !fields.every(field => typeof row[field] === 'string') ||
        !row.id || !row.word || !row.english || !row.provenance ||
        row.status !== 'draft' || ids.has(row.id) ||
        (row.forms !== undefined && (!Array.isArray(row.forms) || !row.forms.every((form: unknown) => typeof form === 'string'))) ||
        (row.grammar !== undefined && typeof row.grammar !== 'string')) {
      throw new Error('Invalid or duplicate dictionary entry');
    }
    ids.add(row.id);
  }
  return value;
}

export async function installedDictionary(): Promise<{ entries: Sense[]; current: boolean }> {
  const latest = await get<{ entries: Sense[] }>('contentPacks', packId);
  if (latest) return { entries: validateDictionaryEntries(latest.entries), current: true };
  for (const previousPackId of previousPackIds) {
    const previous = await get<{ entries: Sense[] }>('contentPacks', previousPackId);
    if (previous) return { entries: validateDictionaryEntries(previous.entries), current: false };
  }
  return { entries: [], current: false };
}

export async function installDictionary(manifest: PackMetadata): Promise<Sense[]> {
  const response = await fetch(packUrl, { cache: 'no-store' });
  if (!response.ok) throw new Error('Dictionary download unavailable');
  const bytes = await response.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const sha256 = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (bytes.byteLength !== manifest.sizeBytes || sha256 !== manifest.sha256) throw new Error('Dictionary integrity check failed');
  const entries = validateDictionaryEntries(JSON.parse(new TextDecoder().decode(bytes)));
  if (entries.length !== manifest.entries) throw new Error('Wrong dictionary entry count');
  await put('contentPacks', { packId, courseVersion: 'town-v3', entries });
  return entries;
}
