// Mizan Gel, glass edition: one timeline (src/glass/timeline.ts) drives every scene,
// the voiceover, captions, sound cues and the travelling light.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { inter } from './theme';
import { AbsFrame, Captions, Scene, StageBack, StageBloom } from './glass/kit';
import { CUES, MUSIC_IN, OVERLAP, SCENES, SceneId, TOTAL, VO, musicVolume, s } from './glass/timeline';
import { App, Batch, Catch, Coach, Finale, Gel, Next, Open, People, Plan, Pot, Salt, SaltTest, Sand, Shop } from './glass/scenes';

export { TOTAL };

const VIEWS: Record<SceneId, { el: React.ReactNode; tilt?: [number, number] }> = {
  open: { el: <Open />, tilt: [0, 0] },
  sand: { el: <Sand />, tilt: [3, -2] },
  salt: { el: <Salt />, tilt: [-3, 2] },
  gel: { el: <Gel />, tilt: [0, -3] },
  catch: { el: <Catch />, tilt: [3, 2] },
  app: { el: <App />, tilt: [-3, -2] },
  batch: { el: <Batch />, tilt: [3, -1] },
  saltTest: { el: <SaltTest />, tilt: [-3, 2] },
  pot: { el: <Pot />, tilt: [3, 2] },
  plan: { el: <Plan />, tilt: [-2, -2] },
  coach: { el: <Coach />, tilt: [0, 3] },
  people: { el: <People />, tilt: [3, -2] },
  shop: { el: <Shop />, tilt: [-3, 2] },
  next: { el: <Next />, tilt: [3, 1] },
  finale: { el: <Finale />, tilt: [0, -3] },
};

export const MizanGlass: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsFrame.Provider value={f}>
      <AbsoluteFill style={{ fontFamily: inter, overflow: 'hidden' }}>
        <StageBack />
        {(Object.keys(SCENES) as SceneId[]).map(id => {
          const from = s(SCENES[id].from);
          const last = id === 'finale';
          const dur = Math.min(TOTAL - from, s(SCENES[id].to) - from + (last ? 0 : OVERLAP));
          return (
            <Sequence key={id} from={from} durationInFrames={dur} name={id}>
              <Scene dur={dur} tilt={VIEWS[id].tilt}>{VIEWS[id].el}</Scene>
            </Sequence>
          );
        })}
        <StageBloom />
        <Captions />
      </AbsoluteFill>
      {VO.map(v => (
        <Sequence key={v.file} from={s(v.at)} name={v.file}>
          <Audio src={staticFile(`audio/${v.file}`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={MUSIC_IN} name="music">
        <Audio src={staticFile('audio/music.mp3')} volume={(lf: number) => musicVolume(lf + MUSIC_IN)} />
      </Sequence>
      {CUES.map((c, i) => (
        <Sequence key={i} from={Math.max(0, s(c.at))} name={c.file}>
          <Audio src={staticFile(`audio/${c.file}`)} volume={c.vol} />
        </Sequence>
      ))}
    </AbsFrame.Provider>
  );
};
