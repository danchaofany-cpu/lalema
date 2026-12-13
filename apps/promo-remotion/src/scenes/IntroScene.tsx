import React from 'react';
import {spring, useCurrentFrame} from 'remotion';
import {FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from '../constants';
import {Mascot} from '../components/Mascot';
import {TitleBlock} from '../components/TitleBlock';
import type {SceneProps} from '../components/SceneProps';

export const IntroScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const peek = spring({
    frame: Math.max(0, frame - 4),
    fps: FPS,
    config: {
      damping: 18,
      stiffness: 95,
      mass: 0.9
    }
  });

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <TitleBlock
        title={'你可能记得\n昨天吃了什么'}
        top={280}
        delay={2}
        titleSize={86}
        subtitleSize={42}
      />
      <Mascot
        size={540}
        left={548}
        bottom={-165}
        translateY={(1 - peek) * 185}
        rotate={-8}
        floatAmount={6}
        scale={1}
      />
    </div>
  );
};
