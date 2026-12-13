import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {asset, COLORS, SCENES} from './constants';
import {SceneFrame} from './components/SceneFrame';
import {IntroScene} from './scenes/IntroScene';
import {QuestionScene} from './scenes/QuestionScene';
import {SignalsScene} from './scenes/SignalsScene';
import {HomeScene} from './scenes/HomeScene';
import {RecordScene} from './scenes/RecordScene';
import {TrendScene} from './scenes/TrendScene';
import {ProfileScene} from './scenes/ProfileScene';
import {EndScene} from './scenes/EndScene';
import {OptionalAudio} from './components/OptionalAudio';
import {audioAssets} from './generated/audioAssets';

const scenes = [
  IntroScene,
  QuestionScene,
  SignalsScene,
  HomeScene,
  RecordScene,
  TrendScene,
  ProfileScene,
  EndScene
];

export const LalemaPromo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.background}}>
      <OptionalAudio
        assetPath={asset('bgm.mp3')}
        volume={0.12}
        loop
        name="bgm.mp3"
        enabled={audioAssets.bgm}
      />
      <OptionalAudio
        assetPath={asset('voice.mp3')}
        volume={1}
        name="voice.mp3"
        enabled={audioAssets.voice}
      />
      {SCENES.map((scene, index) => {
        const Scene = scenes[index];

        return (
          <Sequence
            key={`${scene.start}-${scene.duration}`}
            from={scene.start}
            durationInFrames={scene.duration}
          >
            <SceneFrame duration={scene.duration}>
              <Scene duration={scene.duration} />
            </SceneFrame>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
