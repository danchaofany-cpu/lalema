import React from 'react';
import {useCurrentFrame} from 'remotion';
import {asset, VIDEO_HEIGHT, VIDEO_WIDTH} from '../constants';
import {FloatingLabel} from '../components/FloatingLabel';
import {phoneSlide} from '../components/animation';
import {Mascot} from '../components/Mascot';
import {PhoneMockup} from '../components/PhoneMockup';
import {TitleBlock} from '../components/TitleBlock';
import type {SceneProps} from '../components/SceneProps';

const labels = [
  {text: '形状', top: 590, tone: 'green' as const},
  {text: '颜色', top: 710, tone: 'cream' as const},
  {text: '状态', top: 830, tone: 'blue' as const},
  {text: '时间', top: 950, tone: 'white' as const},
  {text: '备注', top: 1070, tone: 'white' as const}
];

export const RecordScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const phoneAnim = phoneSlide(frame, 10);

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <TitleBlock
        title={'拍照 / 手动\n都能记录'}
        subtitle="不用回忆，点一点就留下来"
        top={105}
        delay={2}
        titleSize={84}
        subtitleSize={38}
      />
      <PhoneMockup
        assetPath={asset('screen-record.png')}
        label="记录详情截图"
        width={585}
        left={44}
        top={485}
        style={phoneAnim}
      />
      <Mascot size={230} left={742} top={365} rotate={-8} floatAmount={6} />
      {labels.map((label, index) => (
        <FloatingLabel
          key={label.text}
          text={label.text}
          left={660}
          top={label.top}
          delay={32 + index * 12}
          tone={label.tone}
          width={190}
        />
      ))}
    </div>
  );
};
