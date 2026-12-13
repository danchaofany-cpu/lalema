import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../constants';
import {pop} from './animation';

type Props = {
  left: number;
  top: number;
  width: number;
  rotate?: number;
  delay?: number;
};

export const GuideArrow: React.FC<Props> = ({
  left,
  top,
  width,
  rotate = 0,
  delay = 0
}) => {
  const frame = useCurrentFrame();
  const anim = pop(frame, delay);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height: 8,
        borderRadius: 999,
        backgroundColor: COLORS.greenDeep,
        transformOrigin: 'left center',
        transform: `${anim.transform} rotate(${rotate}deg)`,
        opacity: anim.opacity,
        boxShadow: '0 8px 18px rgba(95, 163, 121, 0.25)'
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: -4,
          top: -13,
          width: 0,
          height: 0,
          borderTop: '17px solid transparent',
          borderBottom: '17px solid transparent',
          borderLeft: `28px solid ${COLORS.greenDeep}`
        }}
      />
    </div>
  );
};
