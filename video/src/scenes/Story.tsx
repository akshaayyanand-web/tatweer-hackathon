import React from 'react';
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { Backdrop, Words, Pill, ease, useIn } from '../components';
import { C, gradText } from '../theme';

const Drop: React.FC<{ x: number; y: number; s?: number; color?: string; o?: number }> = ({ x, y, s = 1, color = C.water, o = 1 }) => (
  <svg width={26 * s} height={36 * s} viewBox="0 0 26 36" style={{ position: 'absolute', left: x, top: y, opacity: o, filter: `drop-shadow(0 0 10px ${color})` }}>
    <path d="M13 0 C6 11 0 18 0 24 a13 12 0 0 0 26 0 C26 18 20 11 13 0z" fill={color} />
  </svg>
);

// 1. Sand that drains: drops fall through a sand column, straight past the roots.
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const col = useIn(4);
  const grains = Array.from({ length: 140 }, (_, i) => ({ x: (i * 73) % 380, y: 120 + ((i * 131) % 560), r: 2 + (i % 3) }));
  const drops = Array.from({ length: 9 }, (_, i) => {
    const t = ((frame * 6 + i * 95) % 900);
    return { x: 70 + ((i * 97) % 260), y: t - 60, o: interpolate(t, [0, 40, 780, 880], [0, 1, 1, 0]) };
  });
  return (
    <Backdrop hue="sand">
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 140px', gap: 120 }}>
        <div style={{ flex: 1 }}>
          <Pill color={C.sand} delay={0}>AL DHAFRA, UAE</Pill>
          <div style={{ height: 34 }} />
          <Words text="Al Dhafra's sand drains fast." size={96} delay={6} />
          <div style={{ height: 26 }} />
          <Words text="Most of every watering runs straight past the roots." size={52} weight={500} delay={40} color={C.muted} stagger={2} />
        </div>
        <div style={{ position: 'relative', width: 400, height: 820, opacity: col, transform: `translateY(${(1 - col) * 80}px)` }}>
          {/* roots */}
          <svg width="400" height="300" viewBox="0 0 400 300" style={{ position: 'absolute', top: 60 }}>
            {[[-60, 120], [-20, 170], [30, 150], [70, 110]].map(([dx, len], i) => (
              <path key={i} d={`M200 0 C ${200 + dx * 0.4} 60 ${200 + dx} 90 ${200 + dx * 1.2} ${len}`} stroke={C.date} strokeWidth={6 - i % 2} fill="none" strokeLinecap="round"
                strokeDasharray={300} strokeDashoffset={300 * (1 - ease(frame, 10 + i * 4, 50 + i * 4))} />
            ))}
          </svg>
          <div style={{ position: 'absolute', top: 40, left: 0, right: 0, bottom: 60, borderRadius: 40, background: `linear-gradient(180deg, ${C.sand}30, ${C.date}30)`, border: `1.5px solid ${C.sand}44`, overflow: 'hidden' }}>
            {grains.map((g, i) => <div key={i} style={{ position: 'absolute', left: g.x, top: g.y - 60, width: g.r * 2, height: g.r * 2, borderRadius: 9, background: C.sand, opacity: 0.35 }} />)}
            {drops.map((d, i) => <Drop key={i} x={d.x} y={d.y} o={d.o} />)}
          </div>
          {/* plant on top */}
          <svg width="400" height="90" viewBox="0 0 400 90" style={{ position: 'absolute', top: -30 }}>
            <path d="M200 80 C190 40 160 20 120 18 M200 80 C210 40 240 20 280 18 M200 80 C200 40 200 20 200 0" stroke={C.mint} strokeWidth="8" fill="none" strokeLinecap="round" />
          </svg>
          <div style={{ position: 'absolute', bottom: 0, width: '100%', textAlign: 'center', fontSize: 24, color: C.water, fontWeight: 600, opacity: ease(frame, 60, 80) }}>↓ water lost below the roots</div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

// 2. The wells are getting saltier: a gauge that climbs into the red.
export const Salt: React.FC = () => {
  const frame = useCurrentFrame();
  const v = ease(frame, 15, 95);
  const ppm = Math.round(v * 6000);
  const color = interpolateColors(v, [0, 0.5, 1], [C.water, C.sand, C.salt]);
  const R = 260, len = Math.PI * R;
  return (
    <Backdrop hue="salt">
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 140px', gap: 100 }}>
        <div style={{ flex: 1 }}>
          <Words text="And the water comes from wells that keep getting saltier." size={80} delay={4} />
          <div style={{ height: 30 }} />
          <Words text="So farms pay to clean it with RO machines, and dump salty brine next to the same well." size={40} weight={500} delay={50} stagger={2} color={C.muted} />
        </div>
        <div style={{ position: 'relative', width: 620, height: 420 }}>
          <svg width="620" height="360" viewBox="0 0 620 360">
            <path d={`M 50 320 A ${R} ${R} 0 0 1 570 320`} stroke={C.line} strokeWidth="34" fill="none" strokeLinecap="round" />
            <path d={`M 50 320 A ${R} ${R} 0 0 1 570 320`} stroke={color} strokeWidth="34" fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - v * 0.92)} style={{ filter: `drop-shadow(0 0 18px ${color})` }} />
          </svg>
          <div style={{ position: 'absolute', top: 170, width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: -4, color, fontVariantNumeric: 'tabular-nums' }}>{ppm.toLocaleString('en-US')}</div>
            <div style={{ fontSize: 30, color: C.muted, fontWeight: 600, marginTop: -6 }}>ppm salt · example well</div>
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const Frond: React.FC = () => (
  <svg width="220" height="220" viewBox="0 0 220 220">
    <path d="M30 200 Q110 110 200 20" stroke={C.date} strokeWidth="8" fill="none" strokeLinecap="round" />
    {Array.from({ length: 11 }, (_, i) => {
      const t = 0.12 + i * 0.075; const x = 30 + 170 * t, y = 200 - 180 * t;
      return <g key={i}><path d={`M${x} ${y} l -${34 - i} -${10 + i}`} stroke={C.mint} strokeWidth="6" strokeLinecap="round" /><path d={`M${x} ${y} l ${12 + i} ${30 - i}`} stroke={C.mint} strokeWidth="6" strokeLinecap="round" /></g>;
    })}
  </svg>
);

const Bead: React.FC<{ size: number; wet?: number; grey?: number; style?: React.CSSProperties }> = ({ size, wet = 0, grey = 0, style }) => {
  const a = interpolateColors(wet, [0, 1], ['#b99567', '#7fe0ff']);
  const b = interpolateColors(wet, [0, 1], ['#6e4a2b', '#1c8fbf']);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flex: 'none',
      background: `radial-gradient(circle at 32% 28%, #ffffffcc 0 8%, ${a} 30%, ${b} 100%)`,
      boxShadow: `0 0 ${30 * wet + 10}px ${a}99, inset -${size * 0.08}px -${size * 0.1}px ${size * 0.2}px #00000055`,
      filter: `grayscale(${grey}) brightness(${1 - grey * 0.25})`, ...style,
    }} />
  );
};

// 3. The idea: palm waste -> powder -> water beads that swell.
export const Idea: React.FC = () => {
  const frame = useCurrentFrame();
  const step = (d: number) => ({ opacity: ease(frame, d, d + 18), transform: `translateY(${(1 - ease(frame, d, d + 18)) * 40}px)` });
  const wet = ease(frame, 120, 190);
  const label = (t: string) => <div style={{ marginTop: 22, fontSize: 28, color: C.muted, fontWeight: 600, textAlign: 'center' }}>{t}</div>;
  const arrow = (d: number) => <div style={{ fontSize: 60, color: C.mint, opacity: ease(frame, d, d + 12) }}>→</div>;
  return (
    <Backdrop hue="mint">
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 110 }}>
        <Pill delay={0}>THE IDEA</Pill>
        <div style={{ height: 26 }} />
        <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -6, ...gradText(C.mint, C.water), opacity: ease(frame, 8, 26), transform: `scale(${0.9 + ease(frame, 8, 30) * 0.1})` }}>Mizan Gel</div>
        <Words text="Water beads made from date palm waste." size={50} weight={500} delay={22} color={C.muted} style={{ justifyContent: 'center' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 70, marginTop: 70 }}>
          <div style={step(40)}><Frond />{label('Palm fronds: farm waste')}</div>
          {arrow(60)}
          <div style={{ ...step(66), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 220, height: 220, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
              <div style={{ width: 200, height: 110, borderRadius: '50% 50% 20px 20px', background: `radial-gradient(circle at 50% 30%, #d9b787, ${C.date})`, boxShadow: `0 0 40px ${C.date}66` }} />
            </div>
            {label('Ground into powder')}
          </div>
          {arrow(86)}
          <div style={{ ...step(92), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 260, height: 220, transform: `scale(${1 + wet * 0.22})` }}>
              {[[130, 110, 70], [62, 82, 54], [198, 82, 58], [70, 162, 56], [190, 158, 54], [130, 38, 50], [130, 186, 46]].map(([x, y, s], i) => (
                <Bead key={i} size={s} wet={wet} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2 }} />
              ))}
            </div>
            {label(wet > 0.5 ? 'Beads soak up water 💧' : 'Set into gel beads')}
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

// 4. The twist: salt hits the bead and it shrinks.
export const Twist: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hit = ease(frame, 40, 90);
  const cubes = Array.from({ length: 14 }, (_, i) => {
    const ang = (i / 14) * Math.PI * 2;
    const p = spring({ frame: frame - 10 - i * 2, fps, config: { damping: 20 } });
    const r = 520 - p * 230;
    return { x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.75, rot: frame * 3 + i * 40, o: p };
  });
  return (
    <Backdrop hue="salt">
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 120px' }}>
        <div style={{ width: 860 }}>
          <Pill color={C.salt}>THE CATCH</Pill>
          <div style={{ height: 30 }} />
          <Words text="But salt is a gel's weak spot." size={92} delay={6} />
          <div style={{ height: 30 }} />
          <Words text="Salty water makes it hold less, and sodium breaks the beads apart." size={42} weight={500} delay={50} color={C.muted} stagger={2} />
          <div style={{ height: 24 }} />
          <Words text="Nobody tells farmers how salty is too salty." size={42} weight={700} delay={95} color={C.salt} stagger={2} />
        </div>
        <div style={{ flex: 1, position: 'relative', height: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Bead size={360 * (1 - hit * 0.38)} wet={1 - hit * 0.8} grey={hit * 0.6} />
          {cubes.map((c, i) => (
            <div key={i} style={{ position: 'absolute', left: '50%', top: '50%', width: 34, height: 34, borderRadius: 6, background: '#ffffff', opacity: c.o * 0.9, boxShadow: '0 0 18px #fff8', transform: `translate(${c.x - 17}px, ${c.y - 17}px) rotate(${c.rot}deg)` }} />
          ))}
          <div style={{ position: 'absolute', bottom: 90, fontSize: 30, fontWeight: 700, color: C.salt, opacity: ease(frame, 80, 100) }}>− water held</div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
