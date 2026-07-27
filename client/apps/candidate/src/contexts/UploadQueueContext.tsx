import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { indexedDbService, UploadQueueItem } from '../services/indexedDbService';
import { responseApi } from '../api/responseApi';

interface UploadQueueContextType {
  enqueueUpload: (item: Omit<UploadQueueItem, 'id' | 'status' | 'retries' | 'createdAt'>) => Promise<void>;
  pendingCount: number;
  isUploading: boolean;
  isOnline: boolean;
  processQueue: () => Promise<void>;
}

const UploadQueueContext = createContext<UploadQueueContextType | undefined>(undefined);

export const UploadQueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const refreshPendingCount = useCallback(async () => {
    try {
      const items = await indexedDbService.getPending();
      setPendingCount(items.length);
    } catch {
      // Ignore IDB errors
    }
  }, []);

  const processQueue = useCallback(async () => {
    if (!isOnline || isUploading) return;

    setIsUploading(true);
    try {
      const pendingItems = await indexedDbService.getPending();
      setPendingCount(pendingItems.length);

      for (const item of pendingItems) {
        if (!item.id) continue;
        if (item.retries >= 5) continue; // max 5 retries

        try {
          await indexedDbService.updateStatus(item.id, 'UPLOADING');

          if (item.mediaType === 'VIDEO') {
            await responseApi.uploadVideo(item.attemptId, item.questionId, item.blob);
          } else {
            await responseApi.uploadSpoken(item.attemptId, item.questionId, item.blob);
          }

          await indexedDbService.removeItem(item.id);
        } catch (err: any) {
          await indexedDbService.updateStatus(item.id, 'FAILED', err?.message || 'Upload failed');
        }
      }
    } finally {
      setIsUploading(false);
      refreshPendingCount();
    }
  }, [isOnline, isUploading, refreshPendingCount]);

  useEffect(() => {
    refreshPendingCount();
  }, [refreshPendingCount]);

  useEffect(() => {
    if (isOnline) {
      processQueue();
    }
  }, [isOnline, processQueue]);

  const enqueueUpload = async (item: Omit<UploadQueueItem, 'id' | 'status' | 'retries' | 'createdAt'>) => {
    await indexedDbService.enqueue(item);
    await refreshPendingCount();
    if (isOnline) {
      processQueue();
    }
  };

  return (
    <UploadQueueContext.Provider
      value={{
        enqueueUpload,
        pendingCount,
        isUploading,
        isOnline,
        processQueue,
      }}
    >
      {children}
    </UploadQueueContext.Provider>
  );
};

export const useUploadQueue = () => {
  const context = useContext(UploadQueueContext);
  if (!context) {
    throw new Error('useUploadQueue must be used within an UploadQueueProvider');
  }
  return context;
};
