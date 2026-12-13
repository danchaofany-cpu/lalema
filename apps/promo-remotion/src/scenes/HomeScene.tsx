import React from 'react';
import {useCurrentFrame} from 'remotion';
import {asset, COLORS, FONT_FAMILY, VIDEO_HEIGHT, VIDEO_WIDTH} from '../constants';
import {phoneSlide} from '../components/animation';
import {Mascot} from '../components/Mascot';
import {PhoneMockup} from '../components/PhoneMockup';
import {PulseTarget} from '../components/PulseTarget';
import {TitleBlock} from '../components/TitleBlock';
import type {SceneProps} from '../components/SceneProps';

export const HomeScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const phoneAnim = phoneSlide(frame, 10);

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 98,
          height: 66,
          padding: '0 38px',
          borderRadius: 999,
          backgroundColor: COLORS.greenSoft,
          color: COLORS.greenDeep,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_FAMILY,
          fontSize: 42,
          fontWeight: 900,
          letterSpacing: 0,
          transform: 'translateX(-50%)',
          boxShadow: '0 16px 36px rgba(72, 64, 47, 0.09)',
          zIndex: 6
        }}
      >
        打开「拉了吗」
      </div>
      <TitleBlock
        title="每天顺手记一下"
        top={188}
        delay={4}
        titleSize={84}
      />
      <Mascot size={285} left={735} top={405} rotate={8} floatAmount={7} />
      <PhoneMockup
        assetPath={asset('screen-home.png')}
        label="首页截图"
        width={670}
        left={205}
        top={440}
        style={phoneAnim}
      >
        <PulseTarget left="64%" top="33.3%" width="26%" height="5.4%" delay={28} />
      </PhoneMockup>
      <div
        style={{
          position: 'absolute',
          left: 610,
          top: 740,
          minWidth: 246,
          height: 76,
          borderRadius: 999,
          backgroundColor: COLORS.white,
          color: COLORS.greenDeep,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_FAMILY,
          fontSize: 34,
          fontWeight: 900,
          boxShadow: '0 18px 42px rgba(72, 64, 47, 0.14)'
        }}
      >
        点这里记录
      </div>
    </div>
  );
};
