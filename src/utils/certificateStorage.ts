import type { CertificateEntry } from '../types/portfolio';

const DB_NAME = 'builin_portfolio_credentials_db';
const DB_VERSION = 1;
const STORE_NAME = 'certificates';
const FALLBACK_KEY = 'builin_certificates_cache_v1';

function openCertificatesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Could not open IndexedDB'));
  });
}

export async function loadCertificatesFromIndexedDb(): Promise<CertificateEntry[] | null> {
  try {
    const db = await openCertificatesDb();
    return await new Promise<CertificateEntry[] | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = Array.isArray(req.result)
          ? (req.result as CertificateEntry[])
          : [];
        resolve(items.length > 0 ? items : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = window.localStorage.getItem(FALLBACK_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0
        ? (parsed as CertificateEntry[])
        : null;
    } catch {
      return null;
    }
  }
}

export async function syncCertificatesToIndexedDb(
  certificates: CertificateEntry[],
): Promise<{ ok: boolean; quotaExceeded?: boolean }> {
  try {
    const db = await openCertificatesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      for (const cert of certificates) {
        store.put(cert);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return { ok: true };
  } catch (error) {
    const isQuota =
      error instanceof DOMException && error.name === 'QuotaExceededError';
    try {
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(certificates));
      return { ok: true };
    } catch (storageError) {
      const storageQuota =
        isQuota ||
        (storageError instanceof DOMException &&
          storageError.name === 'QuotaExceededError');
      return { ok: false, quotaExceeded: storageQuota };
    }
  }
}
