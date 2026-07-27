import React, { useEffect, useRef } from 'react';

export interface WebcamPreviewProps {
  stream: MediaStream | null;
  recording?: boolean;
}

export const WebcamPreview: React.FC<WebcamPreviewProps> = ({ stream, recording = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className={`webcam-preview ${recording ? 'recording' : ''}`}>
      <video ref={videoRef} autoPlay playsInline muted />
    </div>
  );
};
