import { useState } from 'react';

export function useVideoRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  return { isRecording, recordedBlob, setIsRecording, setRecordedBlob };
}
