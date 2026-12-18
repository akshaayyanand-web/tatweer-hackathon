import { Composition } from 'remotion';
import { MizanGel, TOTAL } from './MizanGel';

export const RemotionRoot = () => (
  <Composition id="MizanGel" component={MizanGel} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);
