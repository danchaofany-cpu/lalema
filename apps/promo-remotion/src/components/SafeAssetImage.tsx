import React, {useState} from 'react';
import {staticFile} from 'remotion';
import {COLORS, FONT_FAMILY} from '../constants';

type Props = {
  assetPath: string;
  alt: string;
  style?: React.CSSProperties;
  imgStyle?: React.CSSProperties;
  placeholderLabel?: string;
};

export const SafeAssetImage: React.FC<Props> = ({
  assetPath,
  alt,
  style,
  imgStyle,
  placeholderLabel
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          border: `3px dashed ${COLORS.line}`,
          borderRadius: 28,
          color: COLORS.muted,
          fontFamily: FONT_FAMILY,
          fontSize: 30,
          fontWeight: 700,
          textAlign: 'center',
          padding: 36,
          ...style
        }}
      >
        {placeholderLabel ?? `${alt} 素材缺失`}
      </div>
    );
  }

  return (
    <img
      src={staticFile(assetPath)}
      alt={alt}
      onError={() => setFailed(true)}
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        ...style,
        ...imgStyle
      }}
    />
  );
};
