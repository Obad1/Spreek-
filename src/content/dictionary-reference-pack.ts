import { get, initStorage } from '../data/storage';
import { normalizeDictionaryQuery, type Sense } from './dictionary-search';

const directory = '/dictionary/reference/';
const activeKey = 'dictionary-reference-active';
const maxPackBytes = 12_000_000;
const maxPackEntries = 12_000;

interface ReferenceSource {
  edition: 'enwiktionary';
  snapshot: string;
  license: 'CC-BY-SA-4.0';
  attribution: string;
  pageUrl: string;
  historyUrl: string;
  changes: string;
}

export interface ReferenceSense extends Omit<Sense, 'provenance'> {
  status: 'reference';
  provenance: ReferenceSource;
}

interface Shard {
  name: string;
  entries: number;
  sizeBytes: number;
  sha256: string;
}

interface ReferenceManifest {
  schemaVersion: number;
  snapshot: string;
  language: string;
  glossLanguage: string;
  entries: number;
  shards: Shard[];
}

interface InstalledReference {
  packId: typeof activeKey;
  revision: string;
  entries: number;
}

function countInRange(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= max;
}

export function installedReference(): Promise<InstalledReference | undefined> {
  return get('contentPacks', activeKey);
}

export async function availableReference(): Promise<ReferenceManifest> {
  const response = await fetch(directory + 'manifest.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Reference manifest unavailable');
  const manifest: ReferenceManifest = await response.json();
  if (manifest?.schemaVersion !== 1 || manifest.language !== 'nl' || manifest.glossLanguage !== 'en' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(manifest.snapshot) || !countInRange(manifest.entries, maxPackEntries) ||
      !Array.isArray(manifest.shards) || !countInRange(manifest.shards.length, 64)) {
    throw new Error('Invalid reference manifest');
  }
  const names = new Set<string>();
  let entries = 0;
  let bytes = 0;
  for (const shard of manifest.shards) {
    if (!shard || !/^dutch-reference-\d{3,5}\.json$/.test(shard.name) || names.has(shard.name) ||
        !/^[0-9a-f]{64}$/.test(shard.sha256) || !countInRange(shard.entries, 500) ||
        !countInRange(shard.sizeBytes, 1_000_000)) throw new Error('Invalid reference shard');
    names.add(shard.name);
    entries += shard.entries;
    bytes += shard.sizeBytes;
  }
  if (entries !== manifest.entries || bytes > maxPackBytes) throw new Error('Reference exceeds package limits');
  return manifest;
}

function hasSourceUrl(value: unknown, path: string): boolean {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.origin === 'https://en.wiktionary.org' && url.pathname.startsWith(path);
  } catch {
    return false;
  }
}

async function loadShard(shard: Shard, snapshot: string, ids: Set<string>): Promise<ReferenceSense[]> {
  const response = await fetch(directory + shard.name, { cache: 'no-store' });
  if (!response.ok) throw new Error('Reference download failed');
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== shard.sizeBytes) throw new Error('Wrong reference shard size');
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if (Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('') !== shard.sha256) {
    throw new Error('Reference checksum failed');
  }
  const rows: ReferenceSense[] = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(rows) || rows.length !== shard.entries) throw new Error('Wrong reference shard count');
  for (const row of rows) {
    const source = row?.provenance;
    if (row?.status !== 'reference' || !/^enwikt\.nl\.[0-9a-f]{64}$/.test(row.id) || ids.has(row.id) ||
        ![row.word, row.english, row.grammar, source?.attribution, source?.changes].every(
          value => typeof value === 'string' && value.trim().length > 0,
        ) || ![row.plural, row.example, row.translation, row.module].every(value => typeof value === 'string') ||
        (row.forms !== undefined && (!Array.isArray(row.forms) || row.forms.some(form => typeof form !== 'string'))) ||
        source?.edition !== 'enwiktionary' || source.snapshot !== snapshot || source.license !== 'CC-BY-SA-4.0' ||
        !hasSourceUrl(source.pageUrl, '/wiki/') || !hasSourceUrl(source.historyUrl, '/w/index.php')) {
      throw new Error('Invalid reference sense');
    }
    ids.add(row.id);
  }
  return rows;
}

export async function installReference(manifest: ReferenceManifest): Promise<InstalledReference> {
  const ids = new Set<string>();
  const rows: ReferenceSense[] = [];
  for (const shard of manifest.shards) rows.push(...await loadShard(shard, manifest.snapshot, ids));

  const db = await initStorage();
  const tx = db.transaction(['contentPacks', 'dictionaryEntries', 'searchIndex'], 'readwrite');
  const entries = tx.objectStore('dictionaryEntries');
  const index = tx.objectStore('searchIndex');
  const packs = tx.objectStore('contentPacks');
  const installed: InstalledReference = { packId: activeKey, revision: manifest.snapshot, entries: rows.length };
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(installed);
    tx.onabort = () => reject(tx.error ?? new Error('Reference installation aborted'));
    const active = packs.get(activeKey);
    active.onsuccess = () => {
      const previous = active.result as InstalledReference | undefined;
      if (previous) {
        const keys = IDBKeyRange.bound([previous.revision], [previous.revision, []]);
        entries.delete(keys);
        index.delete(keys);
      }
      for (const row of rows) {
        const senseId = [installed.revision, row.id];
        entries.put({ senseId, row });
        const terms = [row.word, row.english, ...(row.forms ?? [])].flatMap(value => {
          const normalized = normalizeDictionaryQuery(value);
          return [normalized, ...normalized.split(/[^\p{L}\p{N}-]+/u)];
        });
        for (const term of new Set(terms.filter(Boolean))) {
          index.put({ id: [installed.revision, term, row.id], senseId });
        }
      }
      packs.put(installed);
    };
  });
}

export async function searchReference(reference: InstalledReference, rawQuery: string): Promise<ReferenceSense[]> {
  const query = normalizeDictionaryQuery(rawQuery);
  if (!query) return [];
  const db = await initStorage();
  const tx = db.transaction(['dictionaryEntries', 'searchIndex'], 'readonly');
  const index = tx.objectStore('searchIndex');
  const entries = tx.objectStore('dictionaryEntries');
  const range = IDBKeyRange.bound([reference.revision, query], [reference.revision, query + '\uffff', []]);
  return new Promise((resolve, reject) => {
    const rows: ReferenceSense[] = [];
    tx.oncomplete = () => resolve(rows);
    tx.onabort = () => reject(tx.error ?? new Error('Reference search aborted'));
    const request = index.getAll(range, 120);
    request.onsuccess = () => {
      const unique = new Map<string, string[]>();
      for (const { senseId } of request.result) unique.set(senseId[1], senseId);
      for (const key of unique.values()) {
        const record = entries.get(key);
        record.onsuccess = () => {
          if (record.result) rows.push(record.result.row);
        };
      }
    };
  });
}
