import React from 'react';

export interface AudioPlayerProps {
  src: string;
  maxPlays?: number;
  onPlayCountExhausted?: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ src }) => {
  return (
    <div className="audio-player">
      <audio src={src} controls />
    </div>
  );
};
