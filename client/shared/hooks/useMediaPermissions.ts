import { useState } from 'react';

export function useMediaPermissions() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);

  const requestPermissions = async (video = true, audio = true) => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video, audio });
      setStream(s);
      setHasPermission(true);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Permission denied');
      setHasPermission(false);
    }
  };

  return { stream, error, hasPermission, requestPermissions };
}
