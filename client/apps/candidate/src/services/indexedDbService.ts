export interface UploadQueueItem {
  id?: number;
  attemptId: string;
  questionId: string;
  mediaType: 'VIDEO' | 'SPOKEN';
  blob: Blob;
  status: 'PENDING' | 'UPLOADING' | 'COMPLETED' | 'FAILED';
  retries: number;
  createdAt: string;
  error?: string;
}

class IndexedDbService {
  private dbName = 'ExamPrepUploadQueueDB';
  private dbVersion = 1;
  private storeName = 'uploadQueue';
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDB(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.dbVersion);

        request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            const store = db.createObjectStore(this.storeName, { keyPath: 'id', autoIncrement: true });
            store.createIndex('status', 'status', { unique: false });
          }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    return this.dbPromise;
  }

  async enqueue(item: Omit<UploadQueueItem, 'id' | 'status' | 'retries' | 'createdAt'>): Promise<number> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const queueItem: Omit<UploadQueueItem, 'id'> = {
        ...item,
        status: 'PENDING',
        retries: 0,
        createdAt: new Date().toISOString(),
      };
      const req = store.add(queueItem);
      req.onsuccess = () => resolve(req.result as number);
      req.onerror = () => reject(req.error);
    });
  }

  async getPending(): Promise<UploadQueueItem[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.getAll();
      req.onsuccess = () => {
        const all = req.result as UploadQueueItem[];
        resolve(all.filter((i) => i.status === 'PENDING' || i.status === 'FAILED'));
      };
      req.onerror = () => reject(req.error);
    });
  }

  async updateStatus(id: number, status: UploadQueueItem['status'], error?: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.get(id);
      req.onsuccess = () => {
        const item = req.result as UploadQueueItem;
        if (item) {
          item.status = status;
          if (status === 'FAILED') item.retries += 1;
          if (error) item.error = error;
          store.put(item);
        }
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }

  async removeItem(id: number): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
}

export const indexedDbService = new IndexedDbService();
