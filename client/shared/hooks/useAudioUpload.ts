import { useState } from 'react';

export function useAudioUpload() {
  const [progress, setProgress] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  return { progress, isUploading, setProgress, setIsUploading };
}
