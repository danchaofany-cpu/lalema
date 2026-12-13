import React from 'react';
import {COLORS, FONT_FAMILY} from '../constants';
import {SafeAssetImage} from './SafeAssetImage';

type Props = {
  assetPath: string;
  width?: number;
  left?: number;
  top?: number;
  label: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

const SCREEN_RATIO = 1704 / 786;

export const PhoneMockup: React.FC<Props> = ({
  assetPath,
  width = 560,
  left,
  top,
  label,
  style,
  children
}) => {
  const border = Math.round(width * 0.035);
  const radius = Math.round(width * 0.09);
  const screenHeight = width * SCREEN_RATIO;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        padding: border,
        borderRadius: radius,
        backgroundColor: COLORS.white,
        boxShadow: '0 30px 90px rgba(72, 64, 47, 0.18)',
        ...style
      }}
    >
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          width: '100%',
          height: screenHeight,
          borderRadius: radius - border,
          backgroundColor: '#F4F1EB'
        }}
      >
        <SafeAssetImage
          assetPath={assetPath}
          alt={label}
          placeholderLabel={`${label}\npublic/assets 素材缺失`}
          style={{
            objectFit: 'cover'
          }}
        />
        {children}
      </div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: border + 14,
          width: width * 0.24,
          height: 12,
          borderRadius: 999,
          backgroundColor: 'rgba(36, 36, 36, 0.08)',
          transform: 'translateX(-50%)',
          fontFamily: FONT_FAMILY
        }}
      />
    </div>
  );
};
