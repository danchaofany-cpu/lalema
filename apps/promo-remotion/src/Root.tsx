import React from 'react';
import {Composition} from 'remotion';
import {DURATION_IN_FRAMES, FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from './constants';
import {LalemaPromo} from './LalemaPromo';

export const Root: React.FC = () => {
  return (
    <Composition
      id="LalemaPromo"
      component={LalemaPromo}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
