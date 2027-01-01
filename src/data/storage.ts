// src/data/storage.ts — §6.3 Local data stores (IndexedDB)
// Stores: profiles, preferences, contentPacks, dictionaryEntries/searchIndex,
// attempts, mastery, savedWords, sessions, outbox, consent, schemaVersion

export const DB_NAME = 'spreek';
export const DB_VERSION = 2;

const LEARNER_STORES = ['attempts', 'mastery', 'savedWords', 'sessions', 'outbox', 'consent', 'preferences'];

const STORES = [
  'profiles',
  'preferences',
  'contentPacks',
  'dictionaryEntries',
  'searchIndex',
  'attempts',
  'mastery',
  'savedWords',
  'sessions',
  'outbox',
  'consent',
];

let dbPromise: Promise<IDBDatabase> | null = null;

export function initStorage(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported'));
      return;
    }

    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // profiles
      if (!db.objectStoreNames.contains('profiles')) {
        const profiles = db.createObjectStore('profiles', { keyPath: 'id' });
        profiles.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // preferences
      if (!db.objectStoreNames.contains('preferences')) {
        db.createObjectStore('preferences', { keyPath: 'id' });
      }

      // contentPacks
      if (!db.objectStoreNames.contains('contentPacks')) {
        const packs = db.createObjectStore('contentPacks', { keyPath: 'packId' });
        packs.createIndex('courseVersion', 'courseVersion', { unique: false });
      }

      // dictionaryEntries
      if (!db.objectStoreNames.contains('dictionaryEntries')) {
        const dict = db.createObjectStore('dictionaryEntries', { keyPath: 'senseId' });
        dict.createIndex('lemma', 'lemma', { unique: false });
        dict.createIndex('topic', 'topic', { unique: false });
        dict.createIndex('level', 'level', { unique: false });
      }

      // searchIndex (FTS-like via simple index)
      if (!db.objectStoreNames.contains('searchIndex')) {
        db.createObjectStore('searchIndex', { keyPath: 'id', autoIncrement: true });
      }

      // attempts — keyed unique attemptId
      if (!db.objectStoreNames.contains('attempts')) {
        const attempts = db.createObjectStore('attempts', { keyPath: 'attemptId' });
        attempts.createIndex('profileId', 'profileId', { unique: false });
        attempts.createIndex('skillId', 'skillId', { unique: false });
        attempts.createIndex('date', 'occurredAt', { unique: false });
        attempts.createIndex('contentVersion', 'contentVersion', { unique: false });
      }

      // mastery — keyed profile/skill/modality
      if (!db.objectStoreNames.contains('mastery')) {
        const mastery = db.createObjectStore('mastery', { keyPath: ['profileId', 'skillId', 'modality'] });
        mastery.createIndex('nextReview', 'nextReview', { unique: false });
      }

      // savedWords
      if (!db.objectStoreNames.contains('savedWords')) {
        const saved = db.createObjectStore('savedWords', { keyPath: ['profileId', 'senseId'] });
        saved.createIndex('senseId', 'senseId', { unique: false });
      }

      // sessions — full snapshots
      if (!db.objectStoreNames.contains('sessions')) {
        db.createObjectStore('sessions', { keyPath: 'sessionId' });
      }

      // outbox — pending sync
      if (!db.objectStoreNames.contains('outbox')) {
        const outbox = db.createObjectStore('outbox', { keyPath: 'eventId' });
        outbox.createIndex('profileId', 'profileId', { unique: false });
        outbox.createIndex('occurredAt', 'occurredAt', { unique: false });
      }

      // consent
      if (!db.objectStoreNames.contains('consent')) {
        db.createObjectStore('consent', { keyPath: 'id' });
      }

      const upgrade = req.transaction!;
      for (const name of LEARNER_STORES) {
        const store = upgrade.objectStore(name);
        if (!store.indexNames.contains('profileId')) store.createIndex('profileId', 'profileId');
      }
    };

    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); dbPromise = null; };
      resolve(db);
    };
    req.onerror = () => reject(req.error);
  });

  return dbPromise;
}

function tx(storeNames: string | string[], mode: IDBTransactionMode = 'readonly') {
  const db = dbPromise;
  if (!db) throw new Error('Storage not initialized');
  return db.then((database) => database.transaction(storeNames, mode));
}

export async function get<T>(store: string, key: IDBValidKey): Promise<T | undefined> {
  const t = await tx(store);
  return new Promise((resolve, reject) => {
    const req = t.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function put<T>(store: string, value: T): Promise<void> {
  const t = await tx(store, 'readwrite');
  return new Promise((resolve, reject) => {
    t.oncomplete = () => resolve();
    t.onabort = () => reject(t.error ?? new Error('Save transaction aborted'));
    t.objectStore(store).put(value);
  });
}

export async function del(store: string, key: IDBValidKey): Promise<void> {
  const t = await tx(store, 'readwrite');
  return new Promise((resolve, reject) => {
    t.oncomplete = () => resolve();
    t.onabort = () => reject(t.error ?? new Error('Deletion transaction aborted'));
    t.objectStore(store).delete(key);
  });
}

export async function getAll<T>(store: string, indexName?: string): Promise<T[]> {
  const t = await tx(store);
  const os = indexName ? t.objectStore(store).index(indexName) : t.objectStore(store);
  return new Promise((resolve, reject) => {
    const req = os.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

export async function clearStore(store: string): Promise<void> {
  const t = await tx(store, 'readwrite');
  return new Promise((resolve, reject) => {
    t.oncomplete = () => resolve();
    t.onabort = () => reject(t.error ?? new Error('Deletion transaction aborted'));
    t.objectStore(store).clear();
  });
}

export async function exportLearnerData(profileId: string): Promise<Record<string, unknown>> {
  const transaction = await tx(['profiles', ...LEARNER_STORES]);
  return new Promise((resolve, reject) => {
    const data: Record<string, unknown> = {};
    transaction.oncomplete = () => resolve(data);
    transaction.onabort = () => reject(transaction.error ?? new Error('Export failed'));
    const profile = transaction.objectStore('profiles').get(profileId);
    profile.onsuccess = () => { data.profile = profile.result; };
    for (const name of LEARNER_STORES) {
      const request = transaction.objectStore(name).index('profileId').getAll(profileId);
      request.onsuccess = () => { data[name] = request.result; };
    }
  });
}

export async function deleteLearnerData(profileId: string): Promise<void> {
  const transaction = await tx(['profiles', ...LEARNER_STORES], 'readwrite');
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Deletion failed'));
    transaction.objectStore('profiles').delete(profileId);
    for (const name of LEARNER_STORES) {
      const store = transaction.objectStore(name);
      const request = store.index('profileId').openKeyCursor(IDBKeyRange.only(profileId));
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        store.delete(cursor.primaryKey);
        cursor.continue();
      };
    }
  });
}

export async function saveAssessmentSnapshot(session: object, attempt?: object): Promise<void> {
  const transaction = await tx(['sessions', 'attempts'], 'readwrite');
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Assessment could not be saved'));
    transaction.objectStore('sessions').put(session);
    if (attempt) transaction.objectStore('attempts').put(attempt);
  });
}

export async function putFirstAttempt(attempt: { attemptId: string } & Record<string, unknown>): Promise<void> {
  const transaction = await tx('attempts', 'readwrite');
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Attempt could not be saved'));
    const store = transaction.objectStore('attempts');
    const existing = store.get(attempt.attemptId);
    existing.onsuccess = () => { if (!existing.result) store.add(attempt); };
  });
}

export async function recordPractice<T, Attempt extends { attemptId: string; profileId: string; skillId: string; modality: string } = { attemptId: string; profileId: string; skillId: string; modality: string }>(
  attempt: Attempt,
  updateMastery: (previous: T | undefined) => T,
): Promise<void> {
  const transaction = await tx(['attempts', 'mastery'], 'readwrite');
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Practice could not be saved'));
    const attempts = transaction.objectStore('attempts');
    const mastery = transaction.objectStore('mastery');
    const existing = attempts.get(attempt.attemptId);
    existing.onsuccess = () => {
      if (existing.result) return;
      const entry = mastery.get([attempt.profileId, attempt.skillId, attempt.modality]);
      entry.onsuccess = () => {
        try {
          mastery.put(updateMastery(entry.result as T | undefined));
          attempts.add(attempt);
        } catch {
          transaction.abort();
        }
      };
    };
  });
}
