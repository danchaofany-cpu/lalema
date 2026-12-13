import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../constants';
import {pop} from './animation';

type Props = {
  text: string;
  left: number;
  top: number;
  delay?: number;
  tone?: 'green' | 'cream' | 'white' | 'blue';
  width?: number;
};

const toneStyles = {
  green: {
    background: COLORS.greenSoft,
    border: COLORS.green,
    color: COLORS.greenDeep
  },
  cream: {
    background: COLORS.cream,
    border: COLORS.creamDeep,
    color: '#9A6E24'
  },
  white: {
    background: COLORS.white,
    border: COLORS.line,
    color: COLORS.ink
  },
  blue: {
    background: COLORS.blueSoft,
    border: COLORS.blueDeep,
    color: COLORS.blueDeep
  }
};

export const FloatingLabel: React.FC<Props> = ({
  text,
  left,
  top,
  delay = 0,
  tone = 'green',
  width
}) => {
  const frame = useCurrentFrame();
  const anim = pop(frame, delay);
  const colors = toneStyles[tone];

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        minWidth: width ?? 190,
        height: 86,
        padding: '0 34px',
        borderRadius: 999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
        border: `3px solid ${colors.border}`,
        boxShadow: '0 20px 46px rgba(72, 64, 47, 0.14)',
        color: colors.color,
        fontFamily: FONT_FAMILY,
        fontSize: 38,
        fontWeight: 900,
        letterSpacing: 0,
        ...anim
      }}
    >
      {text}
    </div>
  );
};
