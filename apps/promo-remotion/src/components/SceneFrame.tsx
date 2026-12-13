import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

type Props = {
  children: React.ReactNode;
  duration: number;
};

export const SceneFrame: React.FC<Props> = ({children, duration}) => {
  const frame = useCurrentFrame();
  const fadeIn = Math.min(12, Math.floor(duration * 0.18));
  const fadeOut = Math.min(12, Math.floor(duration * 0.18));
  const enter = interpolate(frame, [0, fadeIn], [0.58, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  const exit = interpolate(frame, [duration - fadeOut, duration], [1, 0.58], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  return <AbsoluteFill style={{opacity: Math.min(enter, exit)}}>{children}</AbsoluteFill>;
};
