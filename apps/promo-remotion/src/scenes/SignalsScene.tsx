import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, VIDEO_HEIGHT, VIDEO_WIDTH} from '../constants';
import {Mascot} from '../components/Mascot';
import {TitleBlock} from '../components/TitleBlock';
import {pop} from '../components/animation';
import type {SceneProps} from '../components/SceneProps';

const signals = [
  {text: '有点干？', x: 118, y: 620, tone: COLORS.cream, rotate: -3},
  {text: '颜色变深？', x: 548, y: 585, tone: COLORS.greenSoft, rotate: 2},
  {text: '两天没拉？', x: 92, y: 840, tone: COLORS.blueSoft, rotate: -1},
  {text: '看完就忘了', x: 550, y: 820, tone: COLORS.cream, rotate: 3}
];

const cardDelays = [18, 33, 48, 63];

export const SignalsScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <TitleBlock
        title={'身体的小信号\n总是看过就忘'}
        top={168}
        delay={2}
        titleSize={80}
      />
      {signals.map((signal, index) => {
        const anim = pop(frame, cardDelays[index]);

        return (
          <div
            key={signal.text}
            style={{
              position: 'absolute',
              left: signal.x,
              top: signal.y,
              width: 420,
              height: 176,
              borderRadius: 42,
              backgroundColor: signal.tone,
              border: `5px solid ${COLORS.white}`,
              boxShadow: '0 26px 64px rgba(72, 64, 47, 0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: COLORS.ink,
              fontFamily: FONT_FAMILY,
              fontSize: 44,
              fontWeight: 920,
              letterSpacing: 0,
              ...anim,
              transform: `${anim.transform} rotate(${signal.rotate}deg)`
            }}
          >
            {signal.text}
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: 182,
          right: 182,
          top: 1198,
          minHeight: 104,
          borderRadius: 999,
          backgroundColor: COLORS.white,
          color: COLORS.softInk,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_FAMILY,
          fontSize: 34,
          fontWeight: 750,
          letterSpacing: 0,
          boxShadow: '0 20px 52px rgba(72, 64, 47, 0.08)',
          ...pop(frame, 82)
        }}
      >
        别靠回忆，顺手记下
      </div>
      <Mascot
        size={430}
        left={598}
        top={1130}
        opacity={0.42}
        rotate={-8}
        floatAmount={7}
      />
    </div>
  );
};
