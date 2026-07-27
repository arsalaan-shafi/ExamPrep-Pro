import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showReconnected, setShowReconnected] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      setTimeout(() => setShowReconnected(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showReconnected) return null;

  return (
    <div
      className={`py-2 px-4 text-center text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
        !isOnline
          ? 'bg-red-600 text-white animate-pulse'
          : 'bg-emerald-600 text-white'
      }`}
    >
      {!isOnline ? (
        <>
          <WifiOff className="w-4 h-4" />
          <span>You are offline. Assessment responses are saved locally and will auto-sync upon reconnect.</span>
        </>
      ) : (
        <>
          <Wifi className="w-4 h-4" />
          <span>Internet Connection Restored. Background sync active.</span>
        </>
      )}
    </div>
  );
};
