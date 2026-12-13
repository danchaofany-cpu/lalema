import React from 'react';
import {useCurrentFrame} from 'remotion';
import {asset} from '../constants';
import {floatY} from './animation';
import {SafeAssetImage} from './SafeAssetImage';

type Props = {
  size: number;
  left?: number;
  top?: number;
  bottom?: number;
  opacity?: number;
  rotate?: number;
  floatAmount?: number;
  translateY?: number;
  scale?: number;
  style?: React.CSSProperties;
};

export const Mascot: React.FC<Props> = ({
  size,
  left,
  top,
  bottom,
  opacity = 1,
  rotate = 0,
  floatAmount = 12,
  translateY = 0,
  scale = 1,
  style
}) => {
  const frame = useCurrentFrame();
  const y = floatY(frame, floatAmount, 88);

  return (
    <div
      style={{
        position: 'absolute',
        width: size,
        height: size,
        left,
        top,
        bottom,
        opacity,
        transform: `translateY(${y + translateY}px) rotate(${rotate}deg) scale(${scale})`,
        transformOrigin: 'center',
        ...style
      }}
    >
      <SafeAssetImage assetPath={asset('logo.png')} alt="拉了吗 mascot" />
    </div>
  );
};
