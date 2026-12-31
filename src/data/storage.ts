// src/data/storage.ts — §6.3 Local data stores (IndexedDB)
// Stores: profiles, preferences, contentPacks, dictionaryEntries/searchIndex,
// attempts, mastery, savedWords, sessions, outbox, consent, schemaVersion

export const DB_NAME = 'spreek';
export const DB_VERSION = 1;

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
    };

    req.onsuccess = () => resolve(req.result);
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
    const req = t.objectStore(store).delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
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
    const req = t.objectStore(store).clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// Scope delete to Spreek database/caches and chosen learner only (§6.3)
export async function deleteLearnerData(profileId: string): Promise<void> {
  const db = await initStorage();
  const tx = db.transaction(
    ['attempts', 'mastery', 'savedWords', 'sessions', 'outbox', 'consent', 'preferences'],
    'readwrite'
  );
  const promises: Promise<void>[] = [];

  // Delete by profileId where applicable
  const deleteByIndex = (storeName: string, indexName: string) => {
    return new Promise<void>((resolve, reject) => {
      const os = tx.objectStore(storeName);
      const idx = os.index(indexName);
      const req = idx.openKeyCursor(IDBKeyRange.only(profileId));
      req.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };
      req.onerror = () => reject(req.error);
    });
  };

  promises.push(deleteByIndex('attempts', 'profileId'));
  promises.push(deleteByIndex('mastery', 'profileId'));
  promises.push(deleteByIndex('savedWords', 'profileId'));
  promises.push(deleteByIndex('sessions', 'profileId'));
  promises.push(deleteByIndex('outbox', 'profileId'));

  await Promise.all(promises);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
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
