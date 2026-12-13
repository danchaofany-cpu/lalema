import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../constants';
import {fadeSlide} from './animation';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  top?: number;
  delay?: number;
  titleSize?: number;
  subtitleSize?: number;
};

export const TitleBlock: React.FC<Props> = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  top = 150,
  delay = 0,
  titleSize = 82,
  subtitleSize = 42
}) => {
  const frame = useCurrentFrame();
  const titleAnim = fadeSlide(frame, delay, 28);
  const subtitleAnim = fadeSlide(frame, delay + 8, 22);

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 96,
        right: 96,
        textAlign: align,
        fontFamily: FONT_FAMILY,
        color: COLORS.ink,
        zIndex: 5
      }}
    >
      {eyebrow ? (
        <div
          style={{
            ...fadeSlide(frame, delay, 22),
            color: COLORS.greenDeep,
            fontSize: 34,
            fontWeight: 800,
            marginBottom: 20
          }}
        >
          {eyebrow}
        </div>
      ) : null}
      <div
        style={{
          ...titleAnim,
          fontSize: titleSize,
          lineHeight: 1.1,
          fontWeight: 950,
          letterSpacing: 0,
          whiteSpace: 'pre-line'
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            ...subtitleAnim,
            color: COLORS.muted,
            fontSize: subtitleSize,
            lineHeight: 1.35,
            fontWeight: 750,
            letterSpacing: 0,
            marginTop: 22,
            whiteSpace: 'pre-line'
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
