import React from 'react';
import {Audio, staticFile} from 'remotion';

type Props = {
  assetPath: string;
  volume: number;
  loop?: boolean;
  name: string;
  enabled: boolean;
};

export const OptionalAudio: React.FC<Props> = ({assetPath, volume, loop, name, enabled}) => {
  if (!enabled) {
    return null;
  }

  return (
    <Audio
      name={name}
      src={staticFile(assetPath)}
      volume={volume}
      loop={loop}
    />
  );
};
