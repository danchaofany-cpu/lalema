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
  {text: '频率', left: 662, top: 620, tone: 'green' as const},
  {text: '类型', left: 662, top: 740, tone: 'cream' as const},
  {text: '颜色', left: 662, top: 860, tone: 'blue' as const},
  {text: '时段', left: 662, top: 980, tone: 'white' as const}
];

export const TrendScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const phoneAnim = phoneSlide(frame, 10);

  return (
    <div style={{width: VIDEO_WIDTH, height: VIDEO_HEIGHT}}>
      <TitleBlock
        eyebrow="近 7 天趋势"
        title="一眼看懂"
        subtitle={'把看过就忘的信号\n变成看得见的变化'}
        top={112}
        delay={2}
        titleSize={86}
        subtitleSize={40}
      />
      <PhoneMockup
        assetPath={asset('screen-trend.png')}
        label="趋势页截图"
        width={590}
        left={44}
        top={485}
        style={phoneAnim}
      />
      <Mascot size={220} left={758} top={360} rotate={8} floatAmount={6} />
      {labels.map((label, index) => (
        <FloatingLabel
          key={label.text}
          text={label.text}
          left={label.left}
          top={label.top}
          delay={34 + index * 12}
          tone={label.tone}
          width={190}
        />
      ))}
    </div>
  );
};
