import React from 'react';
import {useCurrentFrame} from 'remotion';
import {asset, VIDEO_HEIGHT, VIDEO_WIDTH} from '../constants';
import {FloatingLabel} from '../components/FloatingLabel';
import {phoneSlide} from '../components/animation';
import {Mascot} from '../components/Mascot';
import {PhoneMockup} from '../components/PhoneMockup';
import {ShieldBadge} from '../components/ShieldBadge';
import {TitleBlock} from '../components/TitleBlock';
import type {SceneProps} from '../components/SceneProps';

export const ProfileScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const phoneAnim = phoneSlide(frame, 8);

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <TitleBlock
        title={'不吓人，不诊断\n只帮你观察变化'}
        top={124}
        delay={2}
        titleSize={76}
      />
      <PhoneMockup
        assetPath={asset('screen-profile.png')}
        label="我的页面截图"
        width={565}
        left={450}
        top={485}
        style={phoneAnim}
      />
      <Mascot size={280} left={116} top={620} rotate={-6} floatAmount={7} />
      <ShieldBadge left={300} top={675} delay={28} />
      <FloatingLabel text="隐私安全" left={86} top={960} delay={34} tone="green" width={240} />
      <FloatingLabel text="本地记录" left={86} top={1085} delay={44} tone="cream" width={240} />
      <FloatingLabel text="轻松观察" left={86} top={1210} delay={54} tone="white" width={240} />
    </div>
  );
};
