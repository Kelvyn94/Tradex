export interface OfflineDraft<T> {
  id: string;
  userId: number;
  savedAt: string;
  payload: T;
}

const DATABASE_NAME = "tradex-offline";
const DATABASE_VERSION = 1;
const STORE_NAME = "trade-drafts";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Offline storage is not available in this browser."));
      return;
    }

    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("userId", "userId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open offline storage."));
  });
}

export async function getOfflineDrafts<T>(userId: number): Promise<OfflineDraft<T>[]> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).index("userId").getAll(IDBKeyRange.only(userId));
    request.onsuccess = () => resolve((request.result as OfflineDraft<T>[]).sort(
      (a, b) => b.savedAt.localeCompare(a.savedAt)
    ));
    request.onerror = () => reject(request.error ?? new Error("Could not load offline drafts."));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not read offline drafts."));
    };
  });
}

export async function saveOfflineDraft<T>(
  userId: number,
  payload: T,
): Promise<OfflineDraft<T>> {
  const database = await openDatabase();
  const draft: OfflineDraft<T> = {
    id: crypto.randomUUID(),
    userId,
    savedAt: new Date().toISOString(),
    payload,
  };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(draft);
    transaction.oncomplete = () => {
      database.close();
      resolve(draft);
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not save offline draft."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("Offline draft save was cancelled."));
    };
  });
}

export async function deleteOfflineDraft(id: string): Promise<void> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not delete offline draft."));
    };
  });
}
