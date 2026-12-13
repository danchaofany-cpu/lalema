import React from 'react';
import {interpolate, spring, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from '../constants';
import {Mascot} from '../components/Mascot';
import {fadeSlide} from '../components/animation';
import type {SceneProps} from '../components/SceneProps';

export const EndScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const bounce = spring({
    frame: Math.max(0, frame - 4),
    fps: FPS,
    config: {
      damping: 10,
      stiffness: 170,
      mass: 0.7
    }
  });
  const scale = interpolate(bounce, [0, 1], [0.84, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <div
        style={{
          position: 'absolute',
          left: 210,
          top: 330,
          width: 660,
          height: 660,
          borderRadius: 120,
          backgroundColor: COLORS.white,
          boxShadow: '0 34px 90px rgba(72, 64, 47, 0.12)'
        }}
      />
      <Mascot
        size={590}
        left={245}
        top={375}
        floatAmount={9}
        scale={scale}
        style={{filter: 'drop-shadow(0 24px 46px rgba(72, 64, 47, 0.12))'}}
      />
      <div
        style={{
          position: 'absolute',
          left: 96,
          right: 96,
          top: 1085,
          textAlign: 'center',
          color: COLORS.ink,
          fontFamily: FONT_FAMILY
        }}
      >
        <div
          style={{
            ...fadeSlide(frame, 10, 26),
            fontSize: 92,
            lineHeight: 1.1,
            fontWeight: 950,
            letterSpacing: 0
          }}
        >
          拉了吗？
        </div>
        <div
          style={{
            ...fadeSlide(frame, 17, 24),
            marginTop: 18,
            color: COLORS.ink,
            fontSize: 58,
            lineHeight: 1.22,
            fontWeight: 900,
            letterSpacing: 0
          }}
        >
          每天顺手记一下
        </div>
        <div
          style={{
            ...fadeSlide(frame, 24, 24),
            marginTop: 22,
            color: COLORS.muted,
            fontSize: 46,
            lineHeight: 1.35,
            fontWeight: 780,
            letterSpacing: 0
          }}
        >
          轻松观察身体变化
        </div>
      </div>
    </div>
  );
};
