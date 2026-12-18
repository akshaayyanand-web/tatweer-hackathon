import { Composition } from 'remotion';
import { MizanGel, TOTAL as CLASSIC_TOTAL } from './MizanGel';
import { MizanGlass, TOTAL } from './MizanGlass';

export const RemotionRoot = () => (
  <>
    {/* The promo: glass style, with voiceover, music and sound (ElevenLabs). */}
    <Composition id="MizanGelGlass" component={MizanGlass} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
    {/* The first, silent version. */}
    <Composition id="MizanGel" component={MizanGel} durationInFrames={CLASSIC_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
