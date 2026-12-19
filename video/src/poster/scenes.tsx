// The 15 scenes in the poster look. Same timeline, voice and cues as the glass version:
// every delay is tied to a word through vf() (main voiceover) or ES() (the later clips).
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { kufi } from '../theme';
import { PRESS_FRAME, SCENES, VO_START, s } from '../glass/timeline';
import { Bead, Lines, P, Phone, Say, Small, Touch, clamp, fmt, ramp, useCount } from './kit';

const vf = (scene: keyof typeof SCENES, voT: number) => s(VO_START + voT - SCENES[scene].from);
const ES = (sec: number) => s(sec);
const L = 120; // left margin

// ---------------------------------------------------------------------------
// 0. Open: the name, a Start button; the press grows the button into the sand of scene 1.
export const Open: React.FC = () => {
  const f = useCurrentFrame();
  const press = PRESS_FRAME;
  const grow = ramp(f, press + 2, press + 20, 0, 1);
  const R = 42 + grow * 2300;
  return (
    <AbsoluteFill>
      <Small x={L} y={90}>Tatweer Hackathon · Track 1: Environment</Small>
      <Lines lines={['Mizan Gel']} x={0} w={1920} y={300} size={210} align="center" delay={2} />
      <div style={{
        position: 'absolute', left: 960 - (grow > 0 ? R : 130), top: 640 - (grow > 0 ? R : 42), width: grow > 0 ? R * 2 : 260, height: grow > 0 ? R * 2 : 84,
        borderRadius: 999, background: grow > 0 ? P.sand : P.cream, color: P.ink, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 34, fontWeight: 700, opacity: ramp(f, 6, 16), transform: `scale(${f >= press - 2 && f < press + 3 ? 0.94 : 1})`,
      }}>{grow > 0 ? null : 'Start'}</div>
      <Touch keys={[{ t: 8, x: 1500, y: 950 }, { t: press - 3, x: 990, y: 660 }]} presses={[press]} hideAfter={press + 6} color={P.cream} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 1. The sand drinks the water.
export const Sand: React.FC = () => {
  const f = useCurrentFrame();
  const X = 1180, Y = 110, W = 620, H = 780, surf = 170;
  const front = interpolate(f, [30, 220], [surf, H + 120], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const past = vf('sand', 4.92);
  return (
    <AbsoluteFill>
      <Lines lines={['The sand', 'drinks the', '*water.*']} ac={P.blue} x={L} y={140} size={176} delay={4} />
      <Say x={L} y={760} at={past} size={46} w={900} style={{ fontWeight: 650 }}>Most of every watering runs straight past the roots.</Say>
      <div style={{ position: 'absolute', left: X, top: Y, width: W, height: H, overflow: 'hidden', borderRadius: 6 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: surf, bottom: 0, background: '#c79f5f' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: front - 150, height: 150, background: P.blue, opacity: f > 30 ? 0.9 : 0 }} />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <g stroke={P.ink} strokeWidth={5} fill="none" strokeLinecap="round">
            <path d={`M 310 ${surf} C 305 ${surf + 70}, 260 ${surf + 130}, 230 ${surf + 210}`} />
            <path d={`M 310 ${surf} C 318 ${surf + 80}, 360 ${surf + 120}, 390 ${surf + 200}`} />
            <path d={`M 310 ${surf} L 312 ${surf + 240}`} />
          </g>
          <path d={`M 310 ${surf} L 310 ${surf - 80}`} stroke={P.palm} strokeWidth={8} />
          <path d={`M 310 ${surf - 66} C 260 ${surf - 120}, 230 ${surf - 100}, 205 ${surf - 132} C 250 ${surf - 78}, 282 ${surf - 66}, 310 ${surf - 66} Z`} fill={P.palm} />
          <path d={`M 310 ${surf - 50} C 360 ${surf - 110}, 400 ${surf - 90}, 425 ${surf - 122} C 392 ${surf - 60}, 350 ${surf - 50}, 310 ${surf - 50} Z`} fill={P.palm} />
          <line x1={0} x2={W} y1={surf + 270} y2={surf + 270} stroke={P.ink} strokeWidth={3} strokeDasharray="14 12" />
        </svg>
        <div style={{ position: 'absolute', left: 20, top: surf + 280, fontSize: 24, fontWeight: 700 }}>Roots end here</div>
        {[0, 1, 2, 3].map(i => {
          const k = ramp(f, 4 + i * 6, 26 + i * 6, 0, 1);
          return k > 0 && k < 1 ? <div key={i} style={{ position: 'absolute', left: 210 + i * 70, top: -30 + k * (surf + 30), width: 18, height: 26, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: P.blue }} /> : null;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2. The wells are salty (example well: 6,000 ppm).
export const Salt: React.FC = () => {
  const p = useCount(vf('salt', 11.0), 50);
  const limits = [['Dates', '1,350'], ['Tomato', '850'], ['Alfalfa', '650'], ['Pepper', '500']];
  const tooAt = vf('salt', 13.2), listAt = vf('salt', 13.8);
  return (
    <AbsoluteFill>
      <Lines lines={['And the wells', 'are *salty.*']} ac={P.red} x={L} y={100} size={140} delay={4} />
      <div style={{ position: 'absolute', left: L - 10, top: 400, fontSize: 320, fontWeight: 800, letterSpacing: -16, color: P.red, fontVariantNumeric: 'tabular-nums', lineHeight: 1, opacity: ramp(useCurrentFrame(), vf('salt', 11.0) - 4, vf('salt', 11.0) + 4) }}>{fmt(p * 6000)}</div>
      <Say x={L} y={730} at={vf('salt', 11.0) + 10} size={44} style={{ fontWeight: 650 }}>ppm of salt in an example well</Say>
      <Say x={1160} y={420} at={tooAt} size={56} w={680} style={{ fontWeight: 800 }}>Too salty for most crops.</Say>
      {limits.map(([crop, ppm], i) => (
        <Say key={crop} x={1160} y={510 + i * 64} at={listAt + i * 4} size={44} w={640}>
          <span style={{ display: 'inline-block', width: 260 }}>{crop}</span><span style={{ fontWeight: 800 }}>{ppm}</span>
        </Say>
      ))}
      <Small x={1160} y={790} at={listAt + 16}>Highest salt with no yield loss, ppm · FAO Paper 29</Small>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 3. Mizan Gel.
const BEADS = [
  { x: 960, y: 560, s: 180, d: 0 }, { x: 790, y: 520, s: 120, d: 1 }, { x: 1130, y: 510, s: 130, d: 2 },
  { x: 870, y: 640, s: 90, d: 3 }, { x: 1065, y: 650, s: 100, d: 4 }, { x: 650, y: 590, s: 74, d: 5 }, { x: 1270, y: 600, s: 80, d: 6 },
];
export const Gel: React.FC = () => {
  const f = useCurrentFrame();
  const pops = [16.3, 16.55, 16.8, 17.05, 17.2, 17.35, 17.5].map(t => vf('gel', t));
  const facts = [['Water-holding beads.', vf('gel', 17.6)], ['Made from date palm waste.', vf('gel', 18.92)], ['Farms already throw it away.', vf('gel', 20.88)]] as const;
  return (
    <AbsoluteFill>
      <Lines lines={["So we're making"]} x={0} w={1920} align="center" y={90} size={64} weight={600} delay={2} />
      <Lines lines={['Mizan *Gel.*']} ac={P.sand} x={0} w={1920} align="center" y={170} size={230} delay={vf('gel', 16.0)} />
      {BEADS.map((b, i) => {
        const k = ramp(f, pops[b.d], pops[b.d] + 10);
        return <div key={i} style={{ position: 'absolute', left: b.x - b.s / 2, top: b.y - b.s / 2, transform: `scale(${k})`, opacity: k > 0 ? 1 : 0 }}><Bead size={b.s} /></div>;
      })}
      {facts.map(([t, d], i) => (
        <Say key={t} x={L + i * 580} y={810} at={d} size={44} w={560} style={{ fontWeight: 750 }}>{t}</Say>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4. The catch: salt makes a gel hold less and can pull the beads apart.
export const Catch: React.FC = () => {
  const f = useCurrentFrame();
  const saltIn = vf('catch', 23.76), split = vf('catch', 26.48);
  const shrink = ramp(f, saltIn + 20, saltIn + 80, 1, 0.78);
  const apart = ramp(f, split, split + 22);
  const cx = 1440, cy = 440, S = 360;
  return (
    <AbsoluteFill>
      <Lines lines={["But there's", 'a *catch.*']} ac={P.ink} x={L} y={140} size={180} delay={2} />
      <Say x={L} y={600} at={saltIn} size={54} w={900} style={{ fontWeight: 750 }}>Salt makes a gel hold less water,</Say>
      <Say x={L} y={672} at={vf('catch', 26.12)} size={54} w={900} style={{ fontWeight: 750 }}>and can pull the beads apart.</Say>
      {[0, 1].map(half => (
        <div key={half} style={{
          position: 'absolute', left: cx - S / 2, top: cy - S / 2, width: S, height: S, clipPath: half ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)',
          transform: `translateX(${(half ? 1 : -1) * apart * 50}px) rotate(${(half ? 1 : -1) * apart * 10}deg) scale(${shrink})`,
        }}><Bead size={S} color={P.sand} /></div>
      ))}
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.3;
        const k = ramp(f, saltIn + i * 2, saltIn + 30 + i * 2);
        const R = 520 + (S / 2 * shrink + 20 - 520) * k;
        const drift = apart * (Math.cos(a) > 0 ? 50 : -50);
        return <div key={i} style={{ position: 'absolute', left: cx + Math.cos(a) * R - 11 + drift, top: cy + Math.sin(a) * R - 11, width: 22, height: 22, background: P.cream, transform: `rotate(${i * 37}deg)`, opacity: k > 0 ? 1 : 0 }} />;
      })}
      <Small x={L} y={90} align="right">Illustration</Small>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. Mizan, the gel's salt coach.
export const App: React.FC = () => {
  const facts = [['Free.', vf('app', 31.52), undefined], ['Any phone.', vf('app', 32.8), undefined], ['English + عربي.', vf('app', 33.76), kufi]] as const;
  return (
    <AbsoluteFill>
      <Phone x={1230} y={70} w={380} screens={[{ src: 'gel-top', at: 0 }]} delay={4} />
      <Lines lines={['So we built']} x={L} y={120} size={64} weight={600} delay={4} />
      <Lines lines={['Mizan,', "the gel's", '*salt coach.*']} ac={P.palm} x={L} y={200} size={150} delay={vf('app', 28.96)} />
      {facts.map(([t, d, font], i) => (
        <Say key={t} x={L + [0, 230, 560][i]} y={780} at={d} size={54} w={500} style={{ fontWeight: 800, fontFamily: font }}>{t}</Say>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6. Make a batch.
export const Batch: React.FC = () => {
  const f = useCurrentFrame();
  const tap = vf('batch', 39.75) - 4;
  const timerStart = vf('batch', 37.84);
  const secs = Math.round(1200 - Math.max(0, f - timerStart) * 1.5); // runs fast, never reaches zero
  const chosen = f >= tap;
  const chips = ['Round beads', 'Runny, no beads', 'One big lump', 'Soft beads'];
  const X = 650;
  let cx = X;
  const chipX = chips.map(c => { const x = cx; cx += c.length * 17 + 70; return x; });
  return (
    <AbsoluteFill>
      <Phone x={L} y={70} w={380} screens={[{ src: 'gel-batch', at: 0 }, { src: 'gel-fix', at: vf('batch', 40.3) }]} delay={2} />
      <Lines lines={['Make a *batch.*']} ac={P.red} x={X} y={110} size={150} delay={4} />
      <Say x={X} y={330} at={vf('batch', 36.48)} size={40} w={1100} style={{ fontWeight: 650 }}>Any size: 100 ml, 500 ml or 1 litre.</Say>
      <div style={{ position: 'absolute', left: X - 8, top: 390, fontSize: 200, fontWeight: 800, letterSpacing: -8, fontVariantNumeric: 'tabular-nums', opacity: ramp(f, timerStart, timerStart + 10) }}>
        {String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}
      </div>
      <Say x={X + 560} y={470} at={timerStart + 6} size={38} w={520} style={{ fontWeight: 600 }}>in the calcium bath, then rinse.</Say>
      <Say x={X} y={650} at={vf('batch', 38.84)} size={34} w={900} style={{ fontWeight: 700 }}>How did it come out?</Say>
      {chips.map((c, i) => {
        const on = chosen && i === 1;
        const p = ramp(f, vf('batch', 38.84) + i * 3, vf('batch', 38.84) + i * 3 + 12);
        return <div key={c} style={{ position: 'absolute', left: chipX[i], top: 705, padding: '12px 22px', borderRadius: 999, fontSize: 28, fontWeight: 700, border: `3px solid ${on ? P.red : P.ink}`, background: on ? P.red : 'transparent', color: on ? P.cream : P.ink, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>{c}</div>;
      })}
      <Say x={X} y={800} at={tap + 10} size={36} w={1200} style={{ fontWeight: 800, color: P.red }}>Next batch, made stronger: alginate 2.5%, calcium bath 2%.</Say>
      <Touch keys={[{ t: tap - 28, x: 1500, y: 980 }, { t: tap, x: chipX[1] + 130, y: 735 }]} presses={[tap + 4]} hideAfter={tap + 34} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7. Salt test (example results from the app).
export const SaltTest: React.FC = () => {
  const f = useCurrentFrame();
  const costAt = vf('saltTest', 46.36);
  const p = useCount(costAt, 45);
  const barsAt = vf('saltTest', 44.16);
  const bars = [{ label: 'RO water', sub: '300 ppm', v: 50, c: P.cream }, { label: 'Well water', sub: '6,000 ppm', v: 20, c: P.red }];
  return (
    <AbsoluteFill>
      <Lines lines={['Salt test.']} x={L} y={90} size={170} delay={4} />
      <Say x={L} y={290} at={vf('saltTest', 43.12)} size={34} w={900} style={{ fontWeight: 650 }}>Water the beads took up in 1 hour</Say>
      {bars.map((b, i) => {
        const k = ramp(f, barsAt + i * 4, barsAt + i * 4 + 30);
        const h = b.v * 7 * k;
        return (
          <div key={b.label}>
            <div style={{ position: 'absolute', left: L + i * 260, top: 790 - h, width: 190, height: h, background: b.c }} />
            <div style={{ position: 'absolute', left: L + i * 260, top: 790 - h - 80, fontSize: 64, fontWeight: 800, color: b.c, opacity: k }}>+{fmt(b.v * k)}%</div>
            <div style={{ position: 'absolute', left: L + i * 260, top: 805, fontSize: 28, fontWeight: 700, opacity: k }}>{b.label}<div style={{ fontWeight: 500, opacity: 0.6 }}>{b.sub}</div></div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 700, top: 340, fontSize: 280, fontWeight: 800, letterSpacing: -14, color: P.red, fontVariantNumeric: 'tabular-nums', lineHeight: 1, opacity: ramp(f, costAt - 4, costAt + 4) }}>−{fmt(p * 60)}%</div>
      <Say x={712} y={650} at={costAt + 8} size={44} w={700} style={{ fontWeight: 700 }}>less water taken up in this well water.</Say>
      <Say x={712} y={770} at={costAt + 40} size={32} w={700}>It stops working well at about 3,150 ppm.</Say>
      <Phone x={1490} y={110} w={320} screens={[{ src: 'gel-salt', at: 0 }]} delay={6} />
      <Small x={L} y={60} align="right">Example data</Small>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 8. Pot test (example results from the app).
const Cup: React.FC<{ held: number; label: string; at: number; x: number }> = ({ held, label, at, x }) => {
  const f = useCurrentFrame();
  const k = ramp(f, at, at + 45);
  const p = ramp(f, at - 6, at + 8);
  return (
    <div style={{ position: 'absolute', left: x, top: 360, width: 220, opacity: p }}>
      <div style={{ fontSize: 64, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: P.sand }}>{fmt(held * k)} ml</div>
      <div style={{ position: 'relative', marginTop: 16, width: 200, height: 270, clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)', background: 'rgba(242,237,226,0.18)' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '78%', background: '#c79f5f' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${(held / 80) * 78 * k}%`, background: '#5f87d6' }} />
      </div>
      <div style={{ marginTop: 16, fontSize: 32, fontWeight: 700 }}>{label}</div>
    </div>
  );
};
export const Pot: React.FC = () => {
  const more = vf('pot', 52.64);
  const p = useCount(more, 45);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Lines lines={['Pot test.']} x={L} y={90} size={170} delay={4} />
      <Say x={L} y={300} at={vf('pot', 50.0)} size={34} w={700} style={{ fontWeight: 600 }}>Same sand, same 100 ml of water.</Say>
      <Cup held={38} label="Sand alone" at={vf('pot', 50.0)} x={L} />
      <Cup held={59} label="Sand + gel" at={vf('pot', 51.44)} x={L + 300} />
      <div style={{ position: 'absolute', left: 800, top: 330, fontSize: 290, fontWeight: 800, letterSpacing: -14, color: P.sand, fontVariantNumeric: 'tabular-nums', lineHeight: 1, opacity: ramp(f, more - 4, more + 4) }}>+{fmt(p * 21)} ml</div>
      <Say x={812} y={650} at={more + 8} size={44} w={1100} style={{ fontWeight: 700 }}>held by the cup with gel. That's 55% more.</Say>
      <Say x={812} y={740} at={more + 40} size={34} w={900}>Next day, it had lost 25% less water.</Say>
      <Small x={L} y={60} align="right">Example data</Small>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 9. The plan: soak in RO water, then a mix that is safe for the crop and the gel.
export const Plan: React.FC = () => {
  const f = useCurrentFrame();
  const grab = 112, drop = 152;
  const bar0 = L, barW = 1180, barY = 720;
  const xOf = (ppm: number) => bar0 + (ppm / 3500) * barW;
  const cursorPpm = (t: number) => 300 + (1043 - 300) * ramp(t, grab, drop, 0, 1);
  const knob = cursorPpm(f - 4);
  const crop = vf('plan', 61.04), gel = vf('plan', 62.16), s2 = vf('plan', 59.4);
  const show = ramp(f, s2, s2 + 12);
  return (
    <AbsoluteFill>
      <Phone x={1480} y={110} w={320} screens={[{ src: 'gel-plan', at: 0 }, { src: 'gel-plan-ar', at: 150 }]} delay={2} />
      <Lines lines={['Then it builds', 'your *plan.*']} ac={P.palm} x={L} y={80} size={130} delay={4} />
      <Say x={L} y={380} at={vf('plan', 57.6)} size={46} w={1250} style={{ fontWeight: 800 }}>1. Soak the gel in RO water.<span style={{ fontWeight: 500, opacity: 0.6, fontSize: 32 }}>  The least salty water on the farm.</span></Say>
      <Say x={L} y={460} at={s2} size={46} w={1250} style={{ fontWeight: 800 }}>2. Mix in some well water.<span style={{ fontWeight: 500, opacity: 0.6, fontSize: 32 }}>  1.5 buckets for every 10 of RO.</span></Say>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: show }}>
        <div style={{ position: 'absolute', left: bar0, top: barY - 4, width: barW, height: 8, background: 'rgba(18,20,18,0.15)' }} />
        <div style={{ position: 'absolute', left: bar0, top: barY - 4, width: xOf(knob) - bar0, height: 8, background: P.palm }} />
        {[
          { ppm: 1150, label: 'Crop limit', color: P.palm, at: crop, ok: 'Safe for the crop' },
          { ppm: 3150, label: 'Gel limit', color: P.red, at: gel, ok: 'Safe for the gel' },
        ].map(m => (
          <div key={m.label}>
            <div style={{ position: 'absolute', left: xOf(m.ppm) - 2, top: barY - 44, width: 4, height: 88, background: m.color }} />
            <div style={{ position: 'absolute', left: xOf(m.ppm) - 160, width: 320, top: barY - 86, textAlign: 'center', fontSize: 28, fontWeight: 800, color: m.color }}>{m.label}</div>
            <div style={{ position: 'absolute', left: xOf(m.ppm) - 160, width: 320, top: barY + 56, textAlign: 'center', fontSize: 30, fontWeight: 800, opacity: ramp(f, m.at, m.at + 10) }}>✓ {m.ok}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: xOf(knob) - 100, top: barY - 34, width: 200, height: 68, borderRadius: 999, background: P.ink, color: P.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{fmt(knob)} ppm</div>
      </div>
      <Touch keys={[{ t: 84, x: 760, y: 990 }, { t: grab - 2, x: xOf(300), y: barY }, { t: drop, x: xOf(1043), y: barY }]} presses={[grab]} hideAfter={drop + 20} color={P.red} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 10. Still a full RO coach: four tools, one tap each.
export const Coach: React.FC = () => {
  const at = [65.76, 66.76, 67.8, 68.88].map(t => vf('coach', t));
  const tools = [
    ['Bucket test', 'Litres pumped, cleaned and dumped.'],
    ['Weekly check', 'Warns when the RO or the well changes.'],
    ['Shared well map', 'Salt readings from nearby wells.'],
    ['WhatsApp', 'Share your results in one tap.'],
  ];
  const pos = (i: number) => ({ x: L + (i % 2) * 860, y: 450 + Math.floor(i / 2) * 210 });
  return (
    <AbsoluteFill>
      <Lines lines={["And it's still a", 'full *RO coach.*']} ac={P.sand} x={L} y={80} size={130} delay={2} />
      {tools.map(([t, sub], i) => (
        <Say key={t} x={pos(i).x} y={pos(i).y} at={at[i] - 4} size={70} w={820} style={{ fontWeight: 800, letterSpacing: -2.5 }}>
          {t}<div style={{ fontSize: 32, fontWeight: 500, opacity: 0.75, letterSpacing: -0.4, marginTop: 6 }}>{sub}</div>
        </Say>
      ))}
      <Touch keys={[{ t: at[0] - 24, x: 1200, y: 1000 }, ...tools.map((_, i) => ({ t: at[i], x: pos(i).x + 40, y: pos(i).y + 45 }))]} presses={at.map(a => a + 2)} hideAfter={at[3] + 30} color={P.sand} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 11. Real people. The teacher's first try was a thick liquid; the second formed beads.
export const People: React.FC = () => {
  const f = useCurrentFrame();
  const people = [
    ['A school garden keeper', 'Picture guide + stopwatch', ES(2.82)],
    ['A farm owner on borewells', 'A "why this mix is safe" page', ES(4.43)],
    ['A chemistry teacher', 'The batch fixer, salt test and pot test', ES(7.01)],
  ] as const;
  const try1 = ES(8.82), try2 = ES(11.71), beads = ES(13.6);
  return (
    <AbsoluteFill>
      <Lines lines={['Every feature came', 'from *real people.*']} ac={P.palm} x={L} y={70} size={120} delay={4} />
      <Say x={L + 900} y={330} at={people[0][2]} size={24} w={600} style={{ fontWeight: 700, opacity: 0.6 }}>SO WE BUILT</Say>
      {people.map(([who, built, d], i) => (
        <Say key={who} x={L} y={370 + i * 78} at={d} size={44} w={1700} style={{ fontWeight: 750 }}>
          <span style={{ display: 'inline-block', width: 900 }}>{who}</span><span style={{ color: P.palm }}>{built}</span>
        </Say>
      ))}
      <div style={{ position: 'absolute', left: L, top: 640, width: 1680, height: 4, background: P.ink, opacity: 0.2 * ramp(f, try1, try1 + 10) }} />
      <div style={{ position: 'absolute', left: L, top: 690, opacity: ramp(f, try1, try1 + 12), display: 'flex', alignItems: 'center', gap: 34 }}>
        <svg width={170} height={110} viewBox="0 0 190 120">
          <path d={`M 20 70 C 20 ${40 - Math.sin(f / 9) * 4}, 70 30, 100 45 C 140 ${25 + Math.sin(f / 7) * 4}, 180 60, 165 85 C 150 110, 60 115, 30 100 C 10 92, 20 80, 20 70 Z`} fill={P.amber} />
        </svg>
        <div><div style={{ fontSize: 30, fontWeight: 600, opacity: 0.65 }}>Her first try</div><div style={{ fontSize: 60, fontWeight: 800, letterSpacing: -2 }}>A thick liquid.</div></div>
      </div>
      <div style={{ position: 'absolute', left: 980, top: 690, opacity: ramp(f, try2, try2 + 12), display: 'flex', alignItems: 'center', gap: 34 }}>
        <div style={{ position: 'relative', width: 170, height: 110 }}>
          {[[10, 30, 64], [70, 10, 70], [128, 40, 50], [50, 62, 44], [100, 66, 42]].map(([x, y, sz], i) => {
            const k = ramp(f, beads + i * 3, beads + i * 3 + 10);
            return <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})` }}><Bead size={sz} /></div>;
          })}
        </div>
        <div><div style={{ fontSize: 30, fontWeight: 600, opacity: 0.65 }}>When she made it again</div><div style={{ fontSize: 60, fontWeight: 800, letterSpacing: -2, color: P.palm }}>It formed beads.</div></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 12. Al Mohandas Agricultural Materials Co.: what farmers will ask.
export const Shop: React.FC = () => {
  const f = useCurrentFrame();
  const asks = [
    ['How long do the beads last?', 'Next test', ES(6.24)],
    ['Do they work with salty groundwater?', "That's our salt test", ES(8.16)],
    ['Do they affect how plants grow?', 'Next test', ES(10.56)],
  ] as const;
  const tip = ES(11.6);
  return (
    <AbsoluteFill>
      <Lines lines={['We showed it to an', 'agricultural materials *shop.*']} ac={P.red} x={L} y={70} size={100} delay={4} />
      <Say x={L} y={330} at={ES(0.9)} size={34} w={760} style={{ fontWeight: 800 }}>Al Mohandas Agricultural Materials Co.<div style={{ fontSize: 26, fontWeight: 500, opacity: 0.6, marginTop: 4 }}>Farm supply shop, Al Dhafra · from our interview</div></Say>
      <Say x={L} y={460} at={ES(1.2)} size={40} w={720} style={{ fontWeight: 650 }}>“Sandy soil does not retain water for long.”</Say>
      <Say x={L} y={575} at={ES(2.2)} size={40} w={720} style={{ fontWeight: 650 }}>“Date palm waste is easily available in this region.”</Say>
      <Say x={L} y={735} at={tip} size={32} w={760} style={{ fontWeight: 800, color: P.red }}>Their advice: test with different soils and water, and show farmers the results first.</Say>
      <Say x={980} y={330} at={ES(3.6)} size={30} w={800} style={{ fontWeight: 700, opacity: 0.6 }}>FARMERS WILL ASK</Say>
      {asks.map(([q, a, d], i) => (
        <Say key={q} x={980} y={385 + i * 160} at={d} size={50} w={820} style={{ fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.08 }}>
          {q}<div style={{ fontSize: 26, fontWeight: 700, color: P.red, marginTop: 8, letterSpacing: 0, opacity: ramp(f, d + 12, d + 22) }}>→ {a}</div>
        </Say>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 13. Next: measure the beads, then show farmers.
export const Next: React.FC = () => {
  const f = useCurrentFrame();
  const tests = [
    ['Test 1', 'In salty water', 'RO water vs well water', ES(2.88)],
    ['Test 2', 'Water held', 'Sand alone vs sand + gel, in different soils', ES(6.0)],
    ['Test 3', 'How long they last', 'The same beads, checked every week', ES(7.84)],
  ] as const;
  return (
    <AbsoluteFill>
      <Lines lines={['Next: measure it,', 'then show *farmers.*']} ac={P.sand} x={L} y={80} size={130} delay={2} />
      {tests.map(([k, t, sub, d], i) => (
        <Say key={k} x={L + i * 570} y={440} at={d} size={60} w={520} style={{ fontWeight: 800, letterSpacing: -2 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: P.sand, letterSpacing: 0, marginBottom: 8 }}>{k}</div>
          {t}
          <div style={{ fontSize: 30, fontWeight: 500, opacity: 0.7, letterSpacing: -0.3, marginTop: 10 }}>{sub}</div>
          <div style={{ fontSize: 28, fontWeight: 700, marginTop: 22, letterSpacing: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 14, height: 14, borderRadius: '50%', background: P.sand, opacity: 0.35 + 0.65 * Math.abs(Math.sin(f / 10)) }} />Result: measuring now
          </div>
        </Say>
      ))}
      <Say x={L} y={820} at={ES(10.24)} size={40} w={1680} style={{ fontWeight: 800 }}>The gel is a prototype. Then we show farmers the results.</Say>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 14. Finale: centred and still.
export const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const logo = ramp(f, 2, 18);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', opacity: logo, transform: `translateY(${(1 - logo) * 30}px)` }}>
        <Img src={staticFile('mizan.svg')} style={{ width: 140, height: 140, borderRadius: 32 }} />
      </div>
      <Lines lines={['Mizan *Gel*']} ac={P.sand} x={0} w={1920} align="center" y={300} size={220} delay={6} />
      <Lines lines={['Hold *water* in the sand. Keep the *salt* away.']} ac={P.sand} x={0} w={1920} align="center" y={560} size={64} weight={650} delay={ES(1.56)} />
      <Say x={0} y={700} at={ES(3.6)} size={36} w={1920} style={{ textAlign: 'center', fontWeight: 600 }}>Free · any phone · English & <span style={{ fontFamily: kufi }}>عربي</span></Say>
      <Say x={0} y={760} at={ES(3.6) + 4} size={40} w={1920} style={{ textAlign: 'center', fontWeight: 800, color: P.sand }}>akshaayyanand-web.github.io/tatweer-hackathon/app</Say>
      <Say x={0} y={850} at={ES(4.2)} size={28} w={1920} style={{ textAlign: 'center', fontWeight: 600, opacity: 0.65 }}>Gel: prototype, testing now</Say>
    </AbsoluteFill>
  );
};

export const clampUnused = clamp;
