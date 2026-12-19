// Mizan Gel, poster edition: flat colour fields and big type. Same timeline, voiceover,
// music and sound cues as the glass edition (src/glass/timeline.ts); only the picture changes.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { inter } from './theme';
import { Captions, Scene } from './poster/kit';
import { CUES, MUSIC_IN, OVERLAP, SCENES, SceneId, TOTAL, VO, musicVolume, s } from './glass/timeline';
import { App, Batch, Catch, Coach, Finale, Gel, Next, Open, People, Plan, Pot, Salt, SaltTest, Sand, Shop } from './poster/scenes';

export { TOTAL };

const VIEWS: Record<SceneId, React.ReactNode> = {
  open: <Open />, sand: <Sand />, salt: <Salt />, gel: <Gel />, catch: <Catch />, app: <App />, batch: <Batch />,
  saltTest: <SaltTest />, pot: <Pot />, plan: <Plan />, coach: <Coach />, people: <People />, shop: <Shop />, next: <Next />, finale: <Finale />,
};

export const MizanPoster: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ fontFamily: inter, overflow: 'hidden', background: '#121412' }}>
        {(Object.keys(SCENES) as SceneId[]).map(id => {
          const from = s(SCENES[id].from);
          const last = id === 'finale';
          const dur = Math.min(TOTAL - from, s(SCENES[id].to) - from + (last ? 0 : OVERLAP));
          return (
            <Sequence key={id} from={from} durationInFrames={dur} name={id}>
              <Scene id={id} dur={last ? dur + 999 : dur} first={id === 'open'}>{VIEWS[id]}</Scene>
            </Sequence>
          );
        })}
        <Captions frame={f} />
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
    </>
  );
};
