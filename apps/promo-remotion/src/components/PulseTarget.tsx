import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../constants';
import {pulse} from './animation';

type Props = {
  left: string;
  top: string;
  width: string;
  height: string;
  delay?: number;
};

export const PulseTarget: React.FC<Props> = ({left, top, width, height, delay = 0}) => {
  const frame = useCurrentFrame();
  const anim = pulse(frame, delay);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        borderRadius: 999,
        border: `5px solid ${COLORS.greenDeep}`,
        backgroundColor: 'rgba(141, 189, 159, 0.16)',
        pointerEvents: 'none',
        ...anim
      }}
    />
  );
};
