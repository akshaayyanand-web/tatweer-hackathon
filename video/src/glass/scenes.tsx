// The 14 scenes of the glass video. Every delay is tied to a word in the voiceover
// through vf() (paragraph scenes) or s() (ending scenes), so picture and voice stay in sync.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, kufi } from '../theme';
import { SCENES, VO_START, s, PRESS_FRAME, lightColor, rgba } from './timeline';
import {
  Bars, Bead, Big, Dome, GlassCard, Headline, Kicker, Line, Muted, PhoneRig, Ring, Sphere, Tag,
  fmt, ramp, useAbs, useHeavy, usePop,
} from './kit';

// voiceover time (seconds into vo-main) -> frame inside a scene
const vf = (scene: keyof typeof SCENES, voT: number) => s(VO_START + voT - SCENES[scene].from);

// ---------------------------------------------------------------------------
// 0. Cold open: a glass panel, the sphere glides in and presses Start.
export const Open: React.FC = () => {
  const f = useCurrentFrame();
  const press = PRESS_FRAME;
  const down = f >= press - 2 && f < press + 8 ? 0.94 : 1;
  const burst = ramp(f, press, press + 20);
  const c = lightColor(useAbs());
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', opacity: ramp(f, 2, 14) }}>
        <Tag color={C.mint}>Tatweer Hackathon · Track 1: Environment</Tag>
      </div>
      <GlassCard x={560} y={250} w={800} h={440} r={34} z={0.8} delay={2} pad={0}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 52, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Img src={staticFile('mizan.svg')} style={{ width: 96, height: 96, borderRadius: 22, boxShadow: `0 0 50px ${C.mint}55` }} />
          <Big size={70}>Mizan Gel</Big>
          <Muted size={26}>Hold water in the sand. Keep the salt away.</Muted>
        </div>
        <div style={{
          position: 'absolute', left: 260, top: 330, width: 280, height: 76, borderRadius: 999, transform: `scale(${down})`,
          background: `linear-gradient(135deg, ${C.mint}, ${C.water})`, color: '#05140d', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, fontWeight: 800, boxShadow: `0 10px 40px ${C.mint}66, inset 0 2px 0 rgba(255,255,255,0.5)`,
        }}>Start</div>
      </GlassCard>
      {burst > 0 && burst < 1 ? (
        <div style={{ position: 'absolute', left: 960 - 900 * burst, top: 618 - 900 * burst, width: 1800 * burst, height: 1800 * burst, borderRadius: '50%', border: `3px solid ${rgba(c, 0.7)}`, opacity: 1 - burst }} />
      ) : null}
      <Sphere keys={[{ t: 4, x: 1580, y: 900 }, { t: 27, x: 960, y: 618 }]} presses={[press]} hideAfter={48} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 1. The sand drinks the water.
export const Sand: React.FC = () => {
  const f = useCurrentFrame();
  const W = 752, H = 732, surf = 150;
  const front = interpolate(f, [40, 230], [surf, H + 60], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const wet = ramp(f, 34, 50);
  const past = ramp(f, vf('sand', 4.92), vf('sand', 4.92) + 14);
  return (
    <AbsoluteFill>
      <Headline x={130} y={230} w={760} size={88} text="The sand drinks the water." accent={['water']} delay={6} />
      <GlassCard x={130} y={560} w={720} h={200} delay={vf('sand', 4.92)} z={0.6}>
        <Kicker color={C.water}>Every watering</Kicker>
        <Big size={40} style={{ marginTop: 14 }}>Most of it runs straight past the roots.</Big>
      </GlassCard>
      <GlassCard x={980} y={110} w={800} h={780} r={34} z={0.7} pad={24} delay={0}>
        <div style={{ position: 'relative', width: W, height: H, borderRadius: 22, overflow: 'hidden' }}>
          {/* sand */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: surf, bottom: 0, background: 'linear-gradient(180deg, #d9b98a 0%, #c59a63 55%, #9c7042 100%)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: surf, bottom: 0, backgroundImage: 'radial-gradient(rgba(90,55,20,0.35) 1.5px, transparent 2px), radial-gradient(rgba(255,240,210,0.4) 1px, transparent 1.6px)', backgroundSize: '18px 18px, 11px 11px', backgroundPosition: '0 0, 5px 7px' }} />
          {/* water front moving down through the sand */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: front - 170, height: 170, background: `linear-gradient(180deg, rgba(76,195,255,0) 0%, rgba(76,195,255,0.55) 70%, rgba(150,225,255,0.85) 100%)`, opacity: wet, mixBlendMode: 'hard-light' }} />
          {/* root zone */}
          <div style={{ position: 'absolute', left: 30, right: 30, top: surf + 10, height: 240, border: '2px dashed rgba(255,255,255,0.55)', borderRadius: 16 }} />
          <div style={{ position: 'absolute', left: 48, top: surf + 24 }}><Tag color="#ffffff" style={{ background: 'rgba(0,0,0,0.45)' }}>Root zone</Tag></div>
          {/* plant */}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <g stroke="#6b4423" strokeWidth={5} fill="none" strokeLinecap="round">
              <path d={`M 376 ${surf} C 370 ${surf + 60}, 330 ${surf + 120}, 300 ${surf + 200}`} />
              <path d={`M 376 ${surf} C 382 ${surf + 70}, 430 ${surf + 110}, 460 ${surf + 190}`} />
              <path d={`M 376 ${surf} L 378 ${surf + 230}`} />
              <path d={`M 340 ${surf + 90} C 320 ${surf + 110}, 290 ${surf + 120}, 260 ${surf + 130}`} strokeWidth={3} />
              <path d={`M 410 ${surf + 80} C 440 ${surf + 95}, 470 ${surf + 100}, 500 ${surf + 120}`} strokeWidth={3} />
            </g>
            <path d={`M 376 ${surf} L 376 ${surf - 70}`} stroke="#3c7a46" strokeWidth={7} />
            <path d={`M 376 ${surf - 60} C 330 ${surf - 110}, 300 ${surf - 90}, 280 ${surf - 120} C 320 ${surf - 70}, 350 ${surf - 60}, 376 ${surf - 60}`} fill="#4fa860" />
            <path d={`M 376 ${surf - 45} C 420 ${surf - 100}, 460 ${surf - 80}, 480 ${surf - 110} C 450 ${surf - 55}, 410 ${surf - 45}, 376 ${surf - 45}`} fill="#5fbf6e" />
          </svg>
          {/* drops */}
          {[0, 1, 2, 3, 4].map(i => {
            const t0 = 6 + i * 6;
            const k = ramp(f, t0, t0 + 26);
            return k > 0 && k < 1 ? (
              <div key={i} style={{ position: 'absolute', left: 250 + i * 60, top: -30 + k * (surf + 30), width: 22, height: 30, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: 'linear-gradient(180deg, #bfeaff, #4cc3ff)', boxShadow: '0 0 14px #4cc3ff' }} />
            ) : null;
          })}
          {/* past the roots */}
          <div style={{ position: 'absolute', right: 30, bottom: 40, opacity: past, transform: `translateY(${(1 - past) * 20}px)` }}>
            <Tag color="#ffffff" style={{ background: 'rgba(0,40,70,0.6)' }}>↓ Lost below the roots</Tag>
          </div>
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2. The wells are salty (example well: 6,000 ppm).
export const Salt: React.FC = () => {
  const d = vf('salt', 11.0);
  const p = useHeavy(d);
  const limits = [
    ['Dates', '1,350'], ['Tomato', '850'], ['Alfalfa', '650'], ['Pepper', '500'],
  ];
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GlassCard x={130} y={120} w={800} h={740} r={34} z={0.7} delay={2} pad={40}>
        <Kicker color={C.salt}>Example well · salt reading</Kicker>
        <div style={{ position: 'absolute', left: 60, top: 150 }}>
          <Dome size={680} value={(p * 6000) / 8000} marks={[{ at: 1350 / 8000, label: 'Dates', color: C.mint }]} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center' }}>
          <div style={{ fontSize: 130, fontWeight: 900, letterSpacing: -4, fontVariantNumeric: 'tabular-nums', color: p > 0.3 ? C.salt : C.text }}>{fmt(p * 6000)}</div>
          <Muted size={28} style={{ marginTop: -8 }}>ppm of salt · example well</Muted>
        </div>
        <div style={{ position: 'absolute', left: 40, right: 40, bottom: 36, display: 'flex', justifyContent: 'space-between' }}>
          <Muted size={20}>0</Muted><Muted size={20}>8,000 ppm</Muted>
        </div>
      </GlassCard>
      <Headline x={1000} y={170} w={800} size={84} text="And the wells are salty." accent={['salty.']} delay={4} />
      <Headline x={1000} y={400} w={800} size={56} text="Too salty for most crops." color={C.salt} delay={vf('salt', 13.2)} />
      <GlassCard x={1000} y={560} w={780} h={250} delay={vf('salt', 13.6)} z={0.5}>
        <Kicker color={C.mint}>Highest salt with no yield loss (FAO)</Kicker>
        <div style={{ display: 'flex', gap: 14, marginTop: 24, flexWrap: 'wrap' }}>
          {limits.map(([crop, ppm], i) => {
            const k = spring({ frame: f - vf('salt', 13.8) - i * 4, fps: 30, config: { damping: 11, stiffness: 170, mass: 0.8 } });
            return (
              <div key={crop} style={{ padding: '14px 20px', borderRadius: 18, background: 'rgba(91,227,166,0.1)', border: '1.5px solid rgba(91,227,166,0.35)', opacity: Math.min(1, k * 1.5), transform: `scale(${0.7 + 0.3 * k})` }}>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{crop}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: C.mint }}>{ppm}</div>
              </div>
            );
          })}
        </div>
        <Muted size={18} style={{ marginTop: 14 }}>ppm, from FAO Paper 29 (500 ppm per dS/m)</Muted>
      </GlassCard>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 3. Mizan Gel: water-holding beads from date palm waste.
const BEADS = [
  { x: 960, y: 470, s: 190, d: 0 }, { x: 800, y: 420, s: 120, d: 1 }, { x: 1120, y: 410, s: 130, d: 2 },
  { x: 860, y: 580, s: 100, d: 3 }, { x: 1070, y: 590, s: 110, d: 4 }, { x: 700, y: 540, s: 80, d: 5 }, { x: 1230, y: 530, s: 86, d: 6 },
];
export const Gel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pops = [vf('gel', 16.3), vf('gel', 16.55), vf('gel', 16.8), vf('gel', 17.05), vf('gel', 17.2), vf('gel', 17.35), vf('gel', 17.5)];
  const cards = [
    ['01', 'Water-holding beads', vf('gel', 17.6)],
    ['02', 'Made from date palm waste', vf('gel', 18.92)],
    ['03', 'Farms already throw it away', vf('gel', 20.88)],
  ] as const;
  return (
    <AbsoluteFill>
      <Headline x={160} y={80} w={1600} size={58} align="center" text="So we're making" delay={2} color="rgba(244,247,242,0.7)" />
      <Headline x={160} y={150} w={1600} size={120} align="center" text="Mizan Gel." accent={['Gel']} delay={vf('gel', 16.0)} />
      {BEADS.map((b, i) => {
        const k = spring({ frame: f - pops[b.d], fps, config: { damping: 9, stiffness: 160, mass: 0.7 } });
        const fl = Math.sin((f + i * 17) / 26) * 6;
        return (
          <div key={i} style={{ position: 'absolute', left: b.x - b.s / 2, top: b.y - b.s / 2 + fl, opacity: Math.min(1, k * 2), transform: `scale(${k})` }}>
            <Bead size={b.s} />
          </div>
        );
      })}
      {cards.map(([n, t, d], i) => (
        <GlassCard key={n} x={150 + i * 550} y={700} w={520} h={170} delay={d} z={0.5}>
          <Kicker color={C.date}>{n}</Kicker>
          <Big size={36} style={{ marginTop: 14 }}>{t}</Big>
        </GlassCard>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4. The catch: salt makes a gel hold less and can pull the beads apart.
export const Catch: React.FC = () => {
  const f = useCurrentFrame();
  const saltIn = vf('catch', 23.76);
  const split = vf('catch', 26.48);
  const shrink = ramp(f, saltIn + 20, saltIn + 80, 1, 0.8);
  const apart = ramp(f, split, split + 24);
  const crack = ramp(f, split - 18, split);
  const cx = 380, cy = 330; // inside the card
  return (
    <AbsoluteFill>
      <Headline x={130} y={200} w={780} size={92} text="But there's a catch." accent={['catch.']} delay={2} />
      <GlassCard x={130} y={470} w={760} h={300} delay={saltIn} z={0.6}>
        <Kicker color={C.salt}>Salt</Kicker>
        <Big size={40} style={{ marginTop: 14 }}>makes a gel hold less water,</Big>
        <Big size={40} style={{ marginTop: 6, opacity: ramp(f, vf('catch', 26.12), vf('catch', 26.12) + 10) }}>and can pull the beads apart.</Big>
      </GlassCard>
      <GlassCard x={1000} y={130} w={760} h={720} r={34} z={0.7} pad={0} delay={0}>
        <div style={{ position: 'absolute', left: 24, top: 22 }}><Tag>Illustration</Tag></div>
        {[0, 1].map(half => (
          <div key={half} style={{
            position: 'absolute', left: cx - 130, top: cy - 130, width: 260, height: 260,
            clipPath: half ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)',
            transform: `translateX(${(half ? 1 : -1) * apart * 40}px) rotate(${(half ? 1 : -1) * apart * 10}deg) scale(${shrink})`,
          }}>
            <Bead size={260} />
          </div>
        ))}
        {crack > 0 && apart < 0.3 ? (
          <svg width={760} height={720} style={{ position: 'absolute', inset: 0 }}>
            <path d={`M ${cx} ${cy - 105} L ${cx - 12} ${cy - 50} L ${cx + 10} ${cy} L ${cx - 8} ${cy + 50} L ${cx + 4} ${cy + 105}`} stroke="#2a1405" strokeWidth={5} fill="none" strokeDasharray={`${300 * crack} 300`} />
          </svg>
        ) : null}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2 + 0.3;
          const k = ramp(f, saltIn + i * 2, saltIn + 34 + i * 2);
          const R0 = 420, R1 = 150 * shrink + 14;
          const R = R0 + (R1 - R0) * k;
          const drift = apart * (Math.cos(a) > 0 ? 40 : -40);
          return (
            <div key={i} style={{ position: 'absolute', left: cx + Math.cos(a) * R - 9 + drift, top: cy + Math.sin(a) * R - 9, width: 18, height: 18, borderRadius: 3, background: 'rgba(255,255,255,0.92)', boxShadow: '0 0 10px rgba(255,255,255,0.6)', transform: `rotate(${i * 37 + f * 2}deg)`, opacity: k > 0 ? 1 : 0 }} />
          );
        })}
        <div style={{ position: 'absolute', left: 40, right: 40, bottom: 40 }}>
          <Muted size={20}>Water the gel holds</Muted>
          <div style={{ marginTop: 10, height: 18, borderRadius: 99, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ width: `${ramp(f, saltIn + 10, saltIn + 70, 100, 40)}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg, ${C.water}, ${ramp(f, saltIn + 10, saltIn + 70) > 0.5 ? C.salt : C.water})` }} />
          </div>
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. The blow-out: Mizan, the gel's salt coach.
export const App: React.FC = () => {
  const f = useCurrentFrame();
  const flash = 1 - ramp(f, 0, 20);
  const c = lightColor(useAbs());
  const chips = [
    ['Free', 'no sign-up, no cost', vf('app', 31.52), undefined],
    ['Any phone', 'nothing to install', vf('app', 32.8), undefined],
    ['English + عربي', 'both, one tap apart', vf('app', 33.76), kufi],
  ] as const;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,${0.7 * flash}) 0%, ${rgba(c, 0.5 * flash)} 30%, transparent ${30 + 50 * (1 - flash)}%)` }} />
      <PhoneRig x={330} y={70} w={360} screens={[{ src: 'gel-top', at: 0 }]} delay={2} />
      <Headline x={880} y={130} w={920} size={46} text="So we built" color="rgba(244,247,242,0.7)" delay={4} />
      <Headline x={880} y={195} w={920} size={92} text="Mizan, the gel's salt coach." accent={['salt', 'coach.']} delay={vf('app', 28.96)} />
      {chips.map(([t, sub, d, font], i) => (
        <GlassCard key={t} x={880 + i * 315} y={520} w={290} h={190} delay={d} z={0.6 + i * 0.1}>
          <Kicker color={C.mint}>0{i + 1}</Kicker>
          <Big size={36} style={{ marginTop: 16, fontFamily: font }}>{t}</Big>
          <Muted size={20} style={{ marginTop: 8 }}>{sub}</Muted>
        </GlassCard>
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
  const tk = ramp(f, timerStart, timerStart + 90);
  const secs = Math.round(1200 * (1 - tk));
  const chosen = f >= tap;
  const chips = ['Round beads', 'Runny, no beads', 'One big lump', 'Soft beads that fall apart'];
  return (
    <AbsoluteFill>
      <PhoneRig x={150} y={70} w={360} screens={[{ src: 'gel-batch', at: 0 }, { src: 'gel-fix', at: vf('batch', 40.3) }]} delay={2} />
      <div style={{ position: 'absolute', left: 660, top: 88 }}><Tag color={C.mint}>Gel lab · 1</Tag></div>
      <Headline x={660} y={130} w={1100} size={80} text="Make a batch." delay={4} />
      <GlassCard x={660} y={270} w={520} h={300} delay={vf('batch', 36.48)} z={0.5}>
        <Kicker color={C.mint}>Scales the recipe</Kicker>
        <div style={{ marginTop: 6 }}>
          <Bars hideValue width={460} height={140} max={10} delay={vf('batch', 36.6)} data={[
            { label: '100 ml', value: 1, color: C.mint }, { label: '500 ml', value: 5, color: C.mint }, { label: '1 L', value: 10, color: C.mint },
          ]} />
        </div>
      </GlassCard>
      <GlassCard x={1220} y={270} w={540} h={300} delay={vf('batch', 37.84)} z={0.6}>
        <Kicker color={C.water}>Times the setting</Kicker>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 16 }}>
          <Ring frac={tk} size={190} color={C.water}>
            <div style={{ fontSize: 40, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</div>
          </Ring>
          <Muted size={24}>20 minutes in the calcium bath, then rinse.</Muted>
        </div>
      </GlassCard>
      <GlassCard x={660} y={610} w={1100} h={250} delay={vf('batch', 38.84)} z={0.7}>
        <Kicker color={C.sand}>How did it come out?</Kicker>
        <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
          {chips.map((c, i) => {
            const on = chosen && i === 1;
            return (
              <div key={c} style={{ padding: '12px 20px', borderRadius: 999, fontSize: 22, fontWeight: 700, border: `1.5px solid ${on ? C.salt : 'rgba(255,255,255,0.22)'}`, background: on ? 'rgba(255,122,89,0.2)' : 'rgba(255,255,255,0.04)', color: on ? '#ffd2c6' : C.text, transform: on ? `scale(${1 + 0.06 * (1 - ramp(f, tap, tap + 10))})` : undefined }}>{c}</div>
            );
          })}
        </div>
        <div style={{ marginTop: 20, fontSize: 28, fontWeight: 700, color: C.mint, opacity: ramp(f, tap + 10, tap + 22) }}>
          Next batch, made stronger: alginate 2.5%, calcium bath 2%.
        </div>
      </GlassCard>
      <Sphere keys={[{ t: tap - 30, x: 1500, y: 960 }, { t: tap, x: 1010, y: 712 }]} presses={[tap + 4]} hideAfter={tap + 40} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7. Salt test: your water vs your gel (example results from the app).
export const SaltTest: React.FC = () => {
  const f = useCurrentFrame();
  const costAt = vf('saltTest', 46.36);
  const p = useHeavy(costAt);
  const W = 520, H = 210;
  const X = (ppm: number) => (ppm / 6500) * W;
  const Y = (pct: number) => H - (pct / 60) * H;
  const cross = ramp(f, costAt + 60, costAt + 75);
  return (
    <AbsoluteFill>
      <PhoneRig x={1450} y={70} w={350} mirror screens={[{ src: 'gel-salt', at: 0 }]} delay={2} />
      <div style={{ position: 'absolute', left: 130, top: 88 }}><Tag color={C.salt}>Gel lab · 2</Tag></div>
      <Headline x={130} y={130} w={1200} size={80} text="Salt test." delay={4} />
      <GlassCard x={130} y={270} w={600} h={560} delay={vf('saltTest', 43.12)} z={0.5}>
        <Kicker color={C.water}>Water taken up in 1 hour</Kicker>
        <div style={{ marginTop: 30 }}>
          <Bars width={540} height={260} max={60} unit="%" prefix="+" delay={vf('saltTest', 44.16)} data={[
            { label: 'RO water · 300 ppm', value: 50, color: C.water },
            { label: 'Well water · 6,000 ppm', value: 20, color: C.salt },
          ]} />
        </div>
        <Tag style={{ position: 'absolute', left: 28, bottom: 26 }}>Example data</Tag>
      </GlassCard>
      <GlassCard x={770} y={270} w={640} h={560} delay={costAt} z={0.7}>
        <Kicker color={C.salt}>What your salt costs the gel</Kicker>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 10 }}>
          <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: -3, color: C.salt, fontVariantNumeric: 'tabular-nums' }}>−{fmt(p * 60)}%</div>
          <Muted size={24}>less water taken up</Muted>
        </div>
        <svg width={W + 40} height={H + 50} style={{ marginTop: 10, overflow: 'visible' }}>
          <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
          <line x1={0} y1={Y(35)} x2={W} y2={Y(35)} stroke={C.sand} strokeWidth={2} strokeDasharray="8 8" opacity={ramp(f, costAt + 40, costAt + 55)} />
          <text x={W} y={Y(35) - 10} fill={C.sand} fontSize={16} fontFamily="Inter" fontWeight={700} textAnchor="end" opacity={ramp(f, costAt + 40, costAt + 55)}>70% of its best</text>
          <Line pts={[50, 20]} w={X(6000) - X(300)} h={H} max={60} color={C.water} delay={costAt + 10} />
          <circle cx={X(3150) - X(300)} cy={Y(35)} r={9 * cross} fill={C.salt} />
          <text x={X(3150) - X(300)} y={H + 34} fill={C.salt} fontSize={20} fontFamily="Inter" fontWeight={800} textAnchor="middle" opacity={cross}>stops working well ≈ 3,150 ppm</text>
        </svg>
        <Tag style={{ position: 'absolute', left: 28, bottom: 26 }}>Example data · straight-line guess</Tag>
      </GlassCard>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 8. Pot test: sand alone vs sand + gel (example results from the app).
const Cup: React.FC<{ held: number; label: string; color: string; delay: number }> = ({ held, label, color, delay }) => {
  const f = useCurrentFrame();
  const k = ramp(f, delay, delay + 50);
  const p = usePop(delay - 6);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ fontSize: 44, fontWeight: 900, color, fontVariantNumeric: 'tabular-nums' }}>{fmt(held * k)} ml</div>
      <div style={{ position: 'relative', width: 170, height: 230, clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)', background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.25)' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '78%', background: 'linear-gradient(180deg, #d9b98a, #a87a48)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${(held / 80) * 78 * k}%`, background: `linear-gradient(180deg, ${C.water}cc, ${C.water}66)`, boxShadow: `0 -2px 12px ${C.water}` }} />
      </div>
      <Muted size={22} style={{ fontWeight: 700 }}>{label}</Muted>
    </div>
  );
};
export const Pot: React.FC = () => {
  const more = vf('pot', 52.64);
  const p = useHeavy(more);
  return (
    <AbsoluteFill>
      <PhoneRig x={150} y={70} w={350} screens={[{ src: 'gel-pot', at: 0 }]} delay={2} />
      <div style={{ position: 'absolute', left: 620, top: 88 }}><Tag color={C.water}>Gel lab · 3</Tag></div>
      <Headline x={620} y={130} w={1100} size={80} text="Pot test." delay={4} />
      <GlassCard x={620} y={270} w={580} h={560} delay={vf('pot', 50.0)} z={0.5}>
        <Kicker color={C.water}>Same sand, same 100 ml of water</Kicker>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 36 }}>
          <Cup held={38} label="Sand alone" color={C.sand} delay={vf('pot', 50.0)} />
          <Cup held={59} label="Sand + gel" color={C.water} delay={vf('pot', 51.44)} />
        </div>
        <Tag style={{ position: 'absolute', left: 28, bottom: 26 }}>Example data</Tag>
      </GlassCard>
      <GlassCard x={1240} y={270} w={540} h={560} delay={more} z={0.7}>
        <Kicker color={C.mint}>Mizan works it out</Kicker>
        <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: -4, color: C.mint, marginTop: 20, fontVariantNumeric: 'tabular-nums' }}>+{fmt(p * 21)} ml</div>
        <Big size={36}>held by the gel cup</Big>
        <Muted size={26} style={{ marginTop: 10 }}>That is {fmt(p * 55)}% more water.</Muted>
        <div style={{ height: 1.5, background: 'rgba(255,255,255,0.14)', margin: '30px 0 24px' }} />
        <Muted size={24}>Next day, the gel cup had lost</Muted>
        <Big size={44} style={{ color: C.water }}>25% less water</Big>
        <Tag style={{ position: 'absolute', left: 28, bottom: 26 }}>Example data</Tag>
      </GlassCard>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 9. The plan: soak in RO water, then a mix that is safe for the crop and the gel.
// The sphere grips the slider and drags it; the knob lags a little behind.
export const Plan: React.FC = () => {
  const f = useCurrentFrame();
  const grab = 112, drop = 152;
  const cardX = 130, cardY = 490, bar0 = cardX + 50, barW = 1120, barY = cardY + 200;
  const xOf = (ppm: number) => bar0 + (ppm / 3500) * barW;
  const cursorPpm = (t: number) => 300 + (1043 - 300) * ramp(t, grab, drop);
  const knob = cursorPpm(f - 5); // lags 5 frames behind the hand
  const crop = vf('plan', 61.04), gel = vf('plan', 62.16);
  return (
    <AbsoluteFill>
      <PhoneRig x={1450} y={70} w={350} mirror screens={[{ src: 'gel-plan', at: 0 }, { src: 'gel-plan-ar', at: 150 }]} delay={2} />
      <div style={{ position: 'absolute', left: 130, top: 88 }}><Tag color={C.mint}>Gel lab · 4</Tag></div>
      <Headline x={130} y={130} w={1250} size={76} text="Then it builds your plan." delay={4} />
      <GlassCard x={130} y={260} w={600} h={190} delay={vf('plan', 57.6)} z={0.5}>
        <Kicker color={C.water}>Step 1</Kicker>
        <Big size={38} style={{ marginTop: 10 }}>Soak the gel in RO water</Big>
        <Muted size={22} style={{ marginTop: 6 }}>300 ppm: the least salty water on the farm</Muted>
      </GlassCard>
      <GlassCard x={cardX} y={cardY} w={1240} h={350} delay={vf('plan', 59.4)} z={0.6}>
        <Kicker color={C.mint}>Step 2 · Gel-aware mix</Kicker>
        <Muted size={22} style={{ marginTop: 8 }}>RO water plus some well water: 1.5 buckets of well water for every 10 of RO.</Muted>
      </GlassCard>
      {/* the scale sits on top of the card so the cursor can grab it */}
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: ramp(f, vf('plan', 59.4), vf('plan', 59.4) + 10) }}>
        <div style={{ position: 'absolute', left: bar0, top: barY - 6, width: barW, height: 12, borderRadius: 99, background: `linear-gradient(90deg, ${C.water}, ${C.mint} 33%, ${C.sand} 70%, ${C.salt})`, opacity: 0.55 }} />
        {[
          { ppm: 1150, label: 'Crop limit', color: C.mint, at: crop, ok: 'Safe for the crop' },
          { ppm: 3150, label: 'Gel limit · ≈3,150 ppm', color: C.date, at: gel, ok: 'Safe for the gel' },
        ].map(m => (
          <div key={m.label}>
            <div style={{ position: 'absolute', left: xOf(m.ppm) - 1.5, top: barY - 40, width: 3, height: 80, background: m.color }} />
            <div style={{ position: 'absolute', left: xOf(m.ppm) - 150, width: 300, top: barY - 76, textAlign: 'center', fontSize: 20, fontWeight: 800, color: m.color }}>{m.label}</div>
            <div style={{ position: 'absolute', left: xOf(m.ppm) - 150, width: 300, top: barY + 50, textAlign: 'center', fontSize: 24, fontWeight: 800, color: C.text, opacity: ramp(f, m.at, m.at + 10), transform: `scale(${1 + 0.15 * (1 - ramp(f, m.at, m.at + 12))})` }}>
              <span style={{ color: m.color }}>✓</span> {m.ok}
            </div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: xOf(knob) - 95, top: barY - 32, width: 190, height: 64, borderRadius: 999, background: 'rgba(7,22,15,0.8)', border: `2px solid ${C.mint}`, boxShadow: `0 0 30px ${C.mint}66`, color: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 1.5, color: C.mint }}>YOUR MIX</div>
          <div style={{ fontSize: 24, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{fmt(knob)} ppm</div>
        </div>
      </div>
      <Sphere keys={[{ t: 84, x: 760, y: 980 }, { t: grab - 2, x: xOf(300), y: barY }, { t: drop, x: xOf(1043), y: barY }]} presses={[grab]} hideAfter={drop + 24} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 10. Still a full RO coach: four tools, one tap each (the taps fade).
export const Coach: React.FC = () => {
  const f = useCurrentFrame();
  const at = [vf('coach', 65.76), vf('coach', 66.76), vf('coach', 67.8), vf('coach', 68.88)];
  const tiles = [
    { x: 130, w: 400, title: 'Bucket test', sub: 'litres pumped, clean and dumped' },
    { x: 560, w: 400, title: 'Weekly check', sub: 'warns when the RO or the well changes' },
    { x: 990, w: 440, title: 'Shared well map', sub: 'salt readings from nearby wells' },
    { x: 1460, w: 330, title: 'WhatsApp', sub: 'share results in one tap' },
  ];
  const y = 270, h = 560;
  return (
    <AbsoluteFill>
      <Headline x={130} y={110} w={1660} size={80} text="And it's still a full RO coach." accent={['RO', 'coach.']} delay={2} />
      {tiles.map((t, i) => (
        <GlassCard key={t.title} x={t.x} y={y} w={t.w} h={h} delay={at[i] - 4} z={0.4 + i * 0.12}>
          <Kicker color={[C.water, C.mint, C.sand, '#4be27a'][i]}>0{i + 1}</Kicker>
          <Big size={38} style={{ marginTop: 12 }}>{t.title}</Big>
          <Muted size={21} style={{ marginTop: 8 }}>{t.sub}</Muted>
          <div style={{ position: 'absolute', left: 24, right: 24, bottom: 24, height: 260, borderRadius: 18, overflow: 'hidden', background: 'rgba(0,0,0,0.25)' }}>
            {i === 0 ? (
              <div style={{ position: 'absolute', inset: 20, display: 'flex', alignItems: 'flex-end' }}>
                <Bars hideValue width={310} height={150} max={10} delay={at[0] + 4} data={[
                  { label: 'Pumped', value: 10, color: C.sand }, { label: 'Clean', value: 4, color: C.water }, { label: 'Dumped', value: 6, color: C.salt },
                ]} />
              </div>
            ) : null}
            {i === 1 ? (
              <svg width={352} height={260} style={{ position: 'absolute', inset: 0 }}>
                <g transform="translate(24 40)">
                  <Line pts={[30, 32, 31, 33, 32, 34, 45, 52]} w={300} h={170} max={60} color={C.water} delay={at[1] + 2} />
                </g>
                <text x={330} y={70} fill={C.salt} fontSize={18} fontWeight={800} fontFamily="Inter" textAnchor="end" opacity={ramp(f, at[1] + 60, at[1] + 70)}>Changed: check it</text>
              </svg>
            ) : null}
            {i === 2 ? (
              <Img src={staticFile('screens/map.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 55%' }} />
            ) : null}
            {i === 3 ? (
              <div style={{ position: 'absolute', inset: 18, display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'flex-end' }}>
                <div style={{ alignSelf: 'flex-end', maxWidth: 260, padding: '12px 14px', borderRadius: '16px 16px 4px 16px', background: '#1f6b45', fontSize: 18, lineHeight: 1.3, opacity: ramp(f, at[3] + 6, at[3] + 16) }}>My Mizan results: 1.5 buckets of well water for every 10 of RO ✓</div>
              </div>
            ) : null}
          </div>
        </GlassCard>
      ))}
      <Sphere
        keys={[{ t: at[0] - 26, x: 1300, y: 1000 }, ...tiles.map((t, i) => ({ t: at[i], x: t.x + t.w / 2, y: y + 140 }))]}
        presses={at.map(a => a + 2)} hideAfter={at[3] + 40} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 11. Real people. The teacher's first try was a thick liquid; the second formed beads.
const ES = (sec: number) => s(sec);
export const People: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const people = [
    ['School garden keeper', 'Needed the bucket test explained.', 'Picture guide + stopwatch', ES(2.82)],
    ['Farm owner on borewells', 'Needs proof before trusting a mix.', '"Why this mix is safe" + 10 crops', ES(4.43)],
    ['Chemistry teacher', 'Made our gel, twice.', 'Batch fixer + salt test + pot test', ES(7.01)],
  ] as const;
  const try1 = ES(8.82), try2 = ES(11.71), beads = ES(13.6);
  return (
    <AbsoluteFill>
      <Headline x={130} y={70} w={1660} size={66} text="Every feature came from real people." accent={['real', 'people.']} delay={4} />
      {people.map(([who, said, built, d], i) => (
        <GlassCard key={who} x={130 + i * 560} y={190} w={530} h={330} delay={d} z={0.5}>
          <Kicker color={C.sand}>{who}</Kicker>
          <Big size={32} style={{ marginTop: 16, fontWeight: 650 }}>{said}</Big>
          <div style={{ height: 1.5, background: 'rgba(255,255,255,0.14)', margin: '22px 0 16px' }} />
          <Muted size={17} style={{ letterSpacing: 1.5, fontWeight: 700 }}>SO WE BUILT</Muted>
          <div style={{ fontSize: 26, fontWeight: 750, color: C.mint, marginTop: 6 }}>{built}</div>
        </GlassCard>
      ))}
      <GlassCard x={130} y={560} w={1650} h={300} delay={try1} z={0.7} r={34}>
        <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 40 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 30 }}>
            {/* a runny puddle */}
            <svg width={190} height={120} viewBox="0 0 190 120">
              <path d={`M 20 70 C 20 ${40 - Math.sin(f / 9) * 4}, 70 30, 100 45 C 140 ${25 + Math.sin(f / 7) * 4}, 180 60, 165 85 C 150 110, 60 115, 30 100 C 10 92, 20 80, 20 70 Z`} fill={`${C.date}99`} stroke={C.date} strokeWidth={3} />
            </svg>
            <div>
              <Kicker color={C.salt}>Her first try</Kicker>
              <Big size={46} style={{ marginTop: 8 }}>A thick liquid.</Big>
            </div>
          </div>
          <div style={{ fontSize: 60, color: 'rgba(255,255,255,0.4)', opacity: ramp(f, try2 - 10, try2) }}>→</div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 30, opacity: ramp(f, try2, try2 + 12) }}>
            <div style={{ position: 'relative', width: 190, height: 120 }}>
              {[[20, 40, 64], [80, 20, 70], [140, 46, 52], [60, 70, 46], [112, 74, 44]].map(([x, y, sz], i) => {
                const k = spring({ frame: f - beads - i * 3, fps, config: { damping: 9, stiffness: 160, mass: 0.7 } });
                return <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})`, opacity: Math.min(1, k * 2) }}><Bead size={sz} /></div>;
              })}
            </div>
            <div>
              <Kicker color={C.mint}>When she made it again</Kicker>
              <Big size={46} style={{ marginTop: 8 }}>It formed beads. <span style={{ color: C.mint, opacity: ramp(f, beads, beads + 10) }}>✓</span></Big>
            </div>
          </div>
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 12. An agricultural materials shop: what farmers will ask before they use the beads.
export const Shop: React.FC = () => {
  const f = useCurrentFrame();
  const said = [
    ['Sandy soil does not retain water for long.', ES(1.2)],
    ['Date palm waste is easily available in this region.', ES(2.2)],
  ] as const;
  const asks = [
    ['How long do the beads last?', 'Next test', C.sand, ES(6.24)],
    ['Do they work with salty groundwater?', "That's the salt test", C.mint, ES(8.16)],
    ['Do they affect how plants grow?', 'Next test', C.sand, ES(10.56)],
  ] as const;
  const tip = ES(11.6);
  return (
    <AbsoluteFill>
      <Headline x={130} y={70} w={1660} size={62} text="We showed it to an agricultural materials shop." accent={['shop.']} delay={4} />
      <GlassCard x={130} y={200} w={620} h={610} delay={ES(0.9)} z={0.5}>
        <Kicker color={C.sand}>Al Mohandas Agricultural Materials Co.</Kicker>
        <Muted size={20} style={{ marginTop: 8 }}>Farm supply shop, Al Dhafra · from our interview</Muted>
        {said.map(([q, d]) => (
          <div key={q} style={{ marginTop: 26, opacity: ramp(f, d, d + 12), transform: `translateY(${(1 - ramp(f, d, d + 12)) * 14}px)` }}>
            <Big size={30} style={{ fontWeight: 650, lineHeight: 1.25 }}>“{q}”</Big>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 32, right: 32, bottom: 32, opacity: ramp(f, tip, tip + 12) }}>
          <div style={{ height: 1.5, background: 'rgba(255,255,255,0.14)', marginBottom: 16 }} />
          <Muted size={17} style={{ letterSpacing: 1.5, fontWeight: 700 }}>THEIR ADVICE</Muted>
          <div style={{ fontSize: 26, fontWeight: 750, color: C.mint, marginTop: 6, lineHeight: 1.3 }}>Test with different soils and water. Show farmers the results first.</div>
        </div>
      </GlassCard>
      <div style={{ position: 'absolute', left: 810, top: 206, opacity: ramp(f, ES(3.6), ES(3.6) + 12) }}>
        <Kicker color={C.salt}>Farmers will ask</Kicker>
      </div>
      {asks.map(([q, a, col, d], i) => (
        <GlassCard key={q} x={800} y={250 + i * 190} w={990} h={170} delay={d} z={0.6}>
          <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 24 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: 'rgba(255,255,255,0.35)', width: 40 }}>{i + 1}</div>
            <Big size={36} style={{ flex: 1, fontWeight: 700 }}>{q}</Big>
            <div style={{ opacity: ramp(f, d + 14, d + 26) }}><Tag color={col}>{a}</Tag></div>
          </div>
        </GlassCard>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 13. Next: measure the beads, then show farmers.
export const Next: React.FC = () => {
  const tests = [
    ['Test 1', 'In salty water', 'Salt test: RO water vs well water', C.salt, ES(2.88)],
    ['Test 2', 'Water held', 'Pot test: sand alone vs sand + gel, in different soils', C.water, ES(6.0)],
    ['Test 3', 'How long they last', 'The same beads, checked every week', C.sand, ES(7.84)],
  ] as const;
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Headline x={160} y={110} w={1600} size={74} align="center" text="Next: measure it, then show farmers." accent={['farmers.']} delay={2} />
      {tests.map(([k, t, sub, col, d], i) => (
        <GlassCard key={k} x={130 + i * 560} y={290} w={520} h={400} delay={d} z={0.6}>
          <Kicker color={col}>{k}</Kicker>
          <Big size={46} style={{ marginTop: 14 }}>{t}</Big>
          <Muted size={23} style={{ marginTop: 10, lineHeight: 1.35 }}>{sub}</Muted>
          <div style={{ position: 'absolute', left: 28, right: 28, bottom: 28, height: 100, borderRadius: 18, border: '2px dashed rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: col, opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 10)) }} />
            <div style={{ fontSize: 24, fontWeight: 700, color: 'rgba(244,247,242,0.7)' }}>Result: measuring now</div>
          </div>
        </GlassCard>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 750, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: ramp(f, ES(10.24), ES(10.24) + 12) }}>
        <Tag color={C.sand}>Prototype</Tag>
        <div style={{ fontSize: 34, fontWeight: 750, color: C.text }}>Then we show farmers the results.</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 14. Finale.
export const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(2);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', transform: `scale(${p})`, opacity: Math.min(1, p * 1.5) }}>
        <Img src={staticFile('mizan.svg')} style={{ width: 150, height: 150, borderRadius: 34, boxShadow: `0 0 90px ${C.mint}66` }} />
      </div>
      <Headline x={160} y={330} w={1600} size={140} align="center" text="Mizan Gel" accent={['Gel']} delay={6} />
      <Headline x={160} y={510} w={1600} size={58} align="center" text="Hold water in the sand. Keep the salt away." accent={['water', 'salt']} delay={ES(1.56)} />
      <GlassCard x={410} y={660} w={1100} h={200} delay={ES(3.6)} z={0.7} r={34}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 750 }}>Free · any phone · English & <span style={{ fontFamily: kufi }}>عربي</span></div>
          <div style={{ fontSize: 28, fontWeight: 700, color: C.mint, marginTop: 14 }}>akshaayyanand-web.github.io/tatweer-hackathon/app</div>
          <div style={{ marginTop: 16, opacity: ramp(f, ES(4.2), ES(4.2) + 10) }}><Tag color={C.sand}>Gel: prototype, testing now</Tag></div>
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};
