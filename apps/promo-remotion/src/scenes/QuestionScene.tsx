import React from 'react';
import {spring, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from '../constants';
import {Mascot} from '../components/Mascot';
import {fadeSlide} from '../components/animation';
import type {SceneProps} from '../components/SceneProps';

export const QuestionScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const firstLine = fadeSlide(frame, 2, 26);
  const secondLine = fadeSlide(frame, 9, 28);
  const tilt = spring({
    frame: Math.max(0, frame - 16),
    fps: FPS,
    config: {
      damping: 12,
      stiffness: 130,
      mass: 0.75
    }
  });

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <div
        style={{
          position: 'absolute',
          left: 96,
          right: 96,
          top: 260,
          textAlign: 'center',
          color: COLORS.ink,
          fontFamily: FONT_FAMILY,
          letterSpacing: 0,
          zIndex: 5
        }}
      >
        <div
          style={{
            ...firstLine,
            fontSize: 76,
            lineHeight: 1.12,
            fontWeight: 900
          }}
        >
          但你未必记得
        </div>
        <div
          style={{
            ...secondLine,
            marginTop: 22,
            fontSize: 84,
            lineHeight: 1.08,
            fontWeight: 950
          }}
        >
          昨天
          <span style={{color: COLORS.greenDeep, fontSize: 96, fontWeight: 980}}>
            拉得怎么样
          </span>
        </div>
      </div>
      <Mascot
        size={560}
        left={552}
        bottom={-118}
        rotate={-10 - tilt * 7}
        floatAmount={6}
        scale={0.98}
      />
    </div>
  );
};
