import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../constants';
import {pop} from './animation';

type Props = {
  left: number;
  top: number;
  delay?: number;
};

export const ShieldBadge: React.FC<Props> = ({left, top, delay = 0}) => {
  const frame = useCurrentFrame();
  const anim = pop(frame, delay);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: 118,
        height: 136,
        color: COLORS.greenDeep,
        fontFamily: FONT_FAMILY,
        ...anim
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 11,
          top: 0,
          width: 96,
          height: 112,
          borderRadius: '44px 44px 52px 52px',
          backgroundColor: COLORS.greenSoft,
          border: `7px solid ${COLORS.greenDeep}`,
          boxShadow: '0 18px 38px rgba(72, 64, 47, 0.16)'
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 43,
          top: 27,
          width: 32,
          height: 52,
          borderRight: `8px solid ${COLORS.greenDeep}`,
          borderBottom: `8px solid ${COLORS.greenDeep}`,
          transform: 'rotate(42deg)',
          borderRadius: 4
        }}
      />
    </div>
  );
};
