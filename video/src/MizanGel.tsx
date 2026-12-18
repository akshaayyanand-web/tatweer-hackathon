// Mizan Gel: animated promo, about 85 seconds at 1920x1080.
import React from 'react';
import { TransitionSeries, linearTiming, springTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { Hook, Salt, Idea, Twist } from './scenes/Story';
import { Reveal, Feature, Flow, Everything, Testers, Close } from './scenes/Product';
import { C } from './theme';

const T = 16; // transition length in frames

const FEATURES = [
  { n: '01', kicker: 'MAKE A BATCH', title: 'Runny batch? It tells you why.', glow: C.mint, screens: ['gel-batch', 'gel-fix'],
    lines: ['Scales the recipe for 100 ml, 500 ml or 1 L', 'Built-in 20-minute setting timer', 'Fixes the next recipe from how the last one came out'] },
  { n: '02', kicker: 'SALT TEST', title: 'Your water vs your gel.', glow: C.salt, screens: ['gel-salt'], flip: true,
    lines: ['Weigh beads, soak in RO water and well water', 'See how much your own salt cuts what the gel holds', 'Finds the salt level where it stops working well'] },
  { n: '03', kicker: 'POT TEST', title: 'Does it really hold more?', glow: C.water, screens: ['gel-pot'],
    lines: ['Sand alone vs sand + gel, side by side', '5-minute drainage timer', 'Shows extra water held, and slower drying'] },
  { n: '04', kicker: 'GEL + WATER PLAN', title: 'Protect the crop and the gel.', glow: C.mint, screens: ['gel-plan'], flip: true,
    lines: ['Soak the gel in RO water first', 'Gel-aware mix: never past the crop limit or the gel limit', 'Share results on WhatsApp in one tap'] },
  { n: '05', kicker: 'RO COACH', title: 'Makes the low-salt water it needs.', glow: C.water, screens: ['guide', 'chat-mix'],
    lines: ['Bucket test: litres pumped, clean and dumped', 'Crop-safe mix for 10 crops, with the maths shown', 'Weekly check warns when the RO or the well changes'] },
];

const SCENES: { el: React.ReactNode; d: number }[] = [
  { el: <Hook />, d: 180 },
  { el: <Salt />, d: 165 },
  { el: <Idea />, d: 240 },
  { el: <Twist />, d: 220 },
  { el: <Reveal />, d: 180 },
  ...FEATURES.map(f => ({ el: <Feature {...f} />, d: 195 })),
  { el: <Flow />, d: 270 },
  { el: <Everything />, d: 210 },
  { el: <Testers />, d: 220 },
  { el: <Close />, d: 210 },
];

const presentations = [fade(), slide({ direction: 'from-right' }), wipe({ direction: 'from-left' }), slide({ direction: 'from-bottom' })];

export const TOTAL = SCENES.reduce((s, x) => s + x.d, 0) - (SCENES.length - 1) * T;

export const MizanGel: React.FC = () => (
  <TransitionSeries>
    {SCENES.flatMap((s, i) => {
      const seq = <TransitionSeries.Sequence key={`s${i}`} durationInFrames={s.d}>{s.el}</TransitionSeries.Sequence>;
      if (i === SCENES.length - 1) return [seq];
      const timing = i % 2 ? springTiming({ config: { damping: 200 }, durationInFrames: T }) : linearTiming({ durationInFrames: T });
      return [seq, <TransitionSeries.Transition key={`t${i}`} presentation={presentations[i % presentations.length] as any} timing={timing} />];
    })}
  </TransitionSeries>
);
