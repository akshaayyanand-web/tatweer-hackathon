// Glass kit: the stage, the travelling light, glass cards, the glass-sphere cursor,
// captions, the tilted phone rig and live-data widgets.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, inter } from '../theme';
import { CAPTIONS, FPS, lightColor, lightPos, rgba } from './timeline';

// Scenes run inside <Sequence>, where useCurrentFrame() restarts at 0.
// The light needs the absolute frame, so the root passes it down.
export const AbsFrame = React.createContext(0);
export const useAbs = () => React.useContext(AbsFrame);

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut });

// ---------------------------------------------------------------------------
// Stage: the dark room, the light behind the glass, and a footlight pool.
export const StageBack: React.FC = () => {
  const f = useAbs();
  const L = lightPos(f);
  const c = lightColor(f);
  return (
    <AbsoluteFill style={{ background: '#040b08', overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 45%, #0b1f16 0%, #06120c 45%, #030806 100%)` }} />
      <AbsoluteFill style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1.4px)', backgroundSize: '34px 34px',
        backgroundPosition: `${(f * 0.15) % 34}px ${(f * 0.25) % 34}px`,
        maskImage: 'radial-gradient(ellipse 60% 55% at 50% 50%, black 10%, transparent 80%)',
        WebkitMaskImage: 'radial-gradient(ellipse 60% 55% at 50% 50%, black 10%, transparent 80%)',
      }} />
      {/* dim wash, twice the size of the core */}
      <div style={{ position: 'absolute', left: L.x - 520, top: L.y - 520, width: 1040, height: 1040, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(c, 0.22)} 0%, transparent 62%)`, mixBlendMode: 'screen' }} />
      {/* hot core */}
      <div style={{ position: 'absolute', left: L.x - 150, top: L.y - 150, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,255,255,0.95) 0%, ${rgba(c, 0.85)} 30%, transparent 70%)`, filter: 'blur(38px)', mixBlendMode: 'screen' }} />
      {/* footlight pool under the panel */}
      <div style={{ position: 'absolute', left: 260, top: 860, width: 1400, height: 220, borderRadius: '50%', background: `radial-gradient(ellipse, ${rgba(c, 0.2)} 0%, transparent 65%)`, filter: 'blur(10px)' }} />
    </AbsoluteFill>
  );
};

// A softer copy of the light over the fronts, so the glass seems to bloom.
export const StageBloom: React.FC = () => {
  const f = useAbs();
  const L = lightPos(f);
  const c = lightColor(f);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: L.x - 200, top: L.y - 200, width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(c, 0.22)} 0%, transparent 70%)`, filter: 'blur(30px)', mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', left: 360, top: 930, width: 1200, height: 160, borderRadius: '50%', background: `radial-gradient(ellipse, ${rgba(c, 0.08)} 0%, transparent 70%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 220px rgba(0,0,0,0.75)' }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene wrapper: a fake camera (slow dolly and a tilt that settles) plus the exit.
export const Scene: React.FC<{ dur: number; tilt?: [number, number]; dolly?: number; children: React.ReactNode }> = ({ dur, tilt = [3, -2], dolly = 0.04, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const settle = spring({ frame: f, fps, config: { damping: 18, mass: 1.4, stiffness: 50 } });
  const exit = ramp(f, dur - 14, dur, 0, 1);
  const enter = ramp(f, 0, 8);
  const sc = 1 + dolly * (f / dur) + exit * 0.04;
  return (
    <AbsoluteFill style={{ perspective: 2400, opacity: enter * (1 - exit), filter: exit > 0 ? `blur(${exit * 10}px)` : undefined }}>
      <AbsoluteFill style={{ transform: `scale(${sc}) rotateY(${tilt[0] * (1 - settle)}deg) rotateX(${tilt[1] * (1 - settle)}deg) translateY(${-exit * 30}px)`, transformStyle: 'preserve-3d' }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Glass card. Positions are in stage pixels so the light can find each card's edge.
const closestOnRect = (px: number, py: number, x: number, y: number, w: number, h: number) => {
  const cx = clamp(px, x, x + w), cy = clamp(py, y, y + h);
  if (cx !== px || cy !== py) return { x: cx, y: cy, d: Math.hypot(px - cx, py - cy) };
  const opts = [
    { x, y: py, d: px - x }, { x: x + w, y: py, d: x + w - px },
    { x: px, y, d: py - y }, { x: px, y: y + h, d: y + h - py },
  ];
  const m = opts.reduce((a, b) => (b.d < a.d ? b : a));
  return { x: m.x, y: m.y, d: 0 };
};

export const usePop = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 11, stiffness: 170, mass: 0.8 } });
};

export const GlassCard: React.FC<{
  x: number; y: number; w: number; h: number; delay?: number; z?: number; r?: number;
  pad?: number; style?: React.CSSProperties; children?: React.ReactNode; tint?: string; ox?: number; oy?: number;
}> = ({ x, y, w, h, delay = 0, z = 0.5, r = 22, pad = 28, style, children, tint, ox = 0, oy = 0 }) => {
  const abs = useAbs();
  const p = usePop(delay);
  const L0 = lightPos(abs);
  const L = { x: L0.x - ox, y: L0.y - oy }; // ox/oy: where a moved parent sits on the stage
  const c = lightColor(abs);
  const floatY = Math.sin((abs + x * 0.37 + y * 0.21) / 42) * (3 + z * 6);
  const near = closestOnRect(L.x, L.y, x, y, w, h);
  const edge = Math.pow(Math.max(0, 1 - near.d / 240), 2.2);
  const lit = Math.max(0, 1 - near.d / 380);
  const lift = 8 + z * 36;
  const op = clamp(p * 1.6, 0, 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: op, transform: `translateY(${(1 - p) * 40 + floatY - z * 10}px) scale(${0.7 + p * 0.3})` }}>
      {/* shadow grows with height */}
      <div style={{ position: 'absolute', left: w * 0.06, right: w * 0.06, top: h - 10 + lift * 0.6, height: 30 + lift, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: `blur(${12 + lift * 0.6}px)`, opacity: 0.5 + z * 0.4 }} />
      {/* darker slab behind, a little bigger */}
      <div style={{ position: 'absolute', inset: -3, top: 7, bottom: -13, borderRadius: r + 3, background: 'rgba(2,8,5,0.7)', boxShadow: '0 1px 0 rgba(255,255,255,0.04) inset' }} />
      {/* the glass face */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden',
        background: tint ?? 'rgba(7,22,15,0.58)', backdropFilter: 'blur(14px) saturate(1.3)', WebkitBackdropFilter: 'blur(14px) saturate(1.3)',
        border: '1.5px solid rgba(255,255,255,0.14)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.09), inset 0 0 0 1px rgba(255,255,255,0.03)',
      }}>
        {/* sheen */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(165deg, rgba(255,255,255,0.047) 0%, transparent 40%)' }} />
        {/* the light passing through the face, dimmed and a little magnified */}
        <div style={{ position: 'absolute', left: L.x - x - 230, top: L.y - y - 230, width: 460, height: 460, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(c, 0.28)} 0%, transparent 65%)`, opacity: Math.max(0, 1 - near.d / 650) }} />
      </div>
      {/* edge ignition at the closest point */}
      {edge > 0.01 ? (
        <div style={{
          position: 'absolute', inset: 0, borderRadius: r, padding: 1.5,
          background: `radial-gradient(circle 200px at ${near.x - x}px ${near.y - y}px, rgba(255,255,255,1) 0%, ${rgba(c, 0.9)} 30%, transparent 75%)`,
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude',
          opacity: edge,
        }} />
      ) : null}
      {edge > 0.01 ? (
        <div style={{ position: 'absolute', left: near.x - x - 60, top: near.y - y - 60, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(c, 0.55)} 0%, transparent 70%)`, filter: 'blur(8px)', opacity: edge, mixBlendMode: 'screen' }} />
      ) : null}
      <div style={{ position: 'absolute', inset: 0, padding: pad, color: C.text, fontFamily: inter, filter: `brightness(${1 + 0.55 * lit})`, ...style }}>
        {children}
      </div>
    </div>
  );
};

// Small text helpers for inside cards.
export const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.mint }) => (
  <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: 2.5, textTransform: 'uppercase', color }}>{children}</div>
);
export const Big: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 54, style }) => (
  <div style={{ fontSize: size, fontWeight: 800, letterSpacing: -size * 0.03, lineHeight: 1.05, ...style }}>{children}</div>
);
export const Muted: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 24, style }) => (
  <div style={{ fontSize: size, color: 'rgba(244,247,242,0.66)', lineHeight: 1.35, ...style }}>{children}</div>
);
export const Tag: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = 'rgba(244,247,242,0.7)', style }) => (
  <div style={{ display: 'inline-block', fontSize: 16, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color, padding: '6px 12px', borderRadius: 999, border: `1px solid ${color}55`, background: 'rgba(0,0,0,0.25)', ...style }}>{children}</div>
);

// Words that rise in, used for big headlines on the stage.
export const Headline: React.FC<{ text: string; delay?: number; size?: number; x: number; y: number; w?: number; color?: string; align?: 'left' | 'center'; accent?: string[] }> = ({ text, delay = 0, size = 76, x, y, w = 1200, color = C.text, align = 'left', accent = [] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `0 ${size * 0.26}px`, fontFamily: inter, fontSize: size, fontWeight: 800, letterSpacing: -size * 0.035, lineHeight: 1.06, color }}>
      {text.split(' ').map((word, i) => {
        const p = spring({ frame: f - delay - i * 3, fps, config: { damping: 16, mass: 0.7 } });
        const hot = accent.includes(word.replace(/[.,]/g, ''));
        return (
          <span key={i} style={{
            display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * size * 0.5}px)`, filter: `blur(${(1 - p) * 8}px)`,
            ...(hot ? { backgroundImage: `linear-gradient(100deg, ${C.mint}, ${C.water})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : {}),
          }}>{word}</span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Glass-sphere cursor. Keys are scene frames; it glides between them.
export type CursorKey = { t: number; x: number; y: number };
export const Sphere: React.FC<{ keys: CursorKey[]; presses?: number[]; size?: number; hideAfter?: number }> = ({ keys, presses = [], size = 70, hideAfter }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const c = lightColor(abs);
  let x = keys[0].x, y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f >= a.t && f <= b.t) {
      const k = Easing.bezier(0.45, 0, 0.2, 1)((f - a.t) / Math.max(1, b.t - a.t));
      // a gentle arc between points
      x = a.x + (b.x - a.x) * k;
      y = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 40;
    } else if (f > b.t) { x = b.x; y = b.y; }
  }
  const appear = ramp(f, keys[0].t - 10, keys[0].t + 6);
  const gone = hideAfter !== undefined ? ramp(f, hideAfter, hideAfter + 10) : 0;
  let sq = 0;
  let ring = -1;
  for (const p of presses) {
    const k = f - p;
    if (k >= -4 && k < 10) sq = Math.max(sq, Math.sin(((k + 4) / 14) * Math.PI));
    if (k >= 0 && k < 22) ring = k;
  }
  const sx = 1 + 0.12 * sq, sy = 1 - 0.12 * sq;
  const r = size / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: appear * (1 - gone), pointerEvents: 'none' }}>
      {ring >= 0 ? (
        <div style={{ position: 'absolute', left: x - r - ring * 3, top: y - r - ring * 3, width: size + ring * 6, height: size + ring * 6, borderRadius: '50%', border: `2px solid ${rgba(c, 0.8)}`, opacity: 1 - ring / 22 }} />
      ) : null}
      {/* contact shadow */}
      <div style={{ position: 'absolute', left: x - r * 0.8, top: y + r * 0.85, width: size * 0.8, height: size * 0.22, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: 'blur(6px)', opacity: 0.8 + sq * 0.2 }} />
      <div style={{
        position: 'absolute', left: x - r, top: y - r, width: size, height: size, borderRadius: '50%',
        transform: `scale(${sx}, ${sy})`, transformOrigin: '50% 90%',
        backdropFilter: 'blur(1.5px) brightness(1.35) saturate(1.6) contrast(1.1)', WebkitBackdropFilter: 'blur(1.5px) brightness(1.35) saturate(1.6) contrast(1.1)',
        background: `radial-gradient(circle at 50% 60%, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.04) 45%, ${rgba(c, 0.18)} 78%, rgba(255,255,255,0.45) 100%)`,
        boxShadow: `-2.5px 0 0 rgba(255,70,90,0.45), 2.5px 0 0 rgba(70,220,255,0.45), inset 0 -10px 18px rgba(255,255,255,0.18), inset 0 8px 14px rgba(0,0,0,0.35), 0 14px 30px rgba(0,0,0,0.45)`,
      }}>
        {/* painted specular glaze */}
        <div style={{ position: 'absolute', left: size * 0.18, top: size * 0.1, width: size * 0.42, height: size * 0.26, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 55%, transparent 75%)', transform: 'rotate(-25deg)' }} />
        <div style={{ position: 'absolute', right: size * 0.16, bottom: size * 0.14, width: size * 0.16, height: size * 0.1, borderRadius: '50%', background: 'rgba(255,255,255,0.55)', filter: 'blur(1.5px)' }} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Captions from the voiceover word timings.
export const Captions: React.FC = () => {
  const f = useAbs();
  const t = f / FPS;
  const ph = CAPTIONS.find(p => t >= p.start - 0.08 && t <= p.end + 0.3);
  if (!ph) return null;
  const inA = ramp(t, ph.start - 0.08, ph.start + 0.06);
  const outA = ramp(t, ph.end + 0.15, ph.end + 0.3);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: inA * (1 - outA) }}>
      <div style={{
        display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1400, padding: '14px 30px', borderRadius: 22,
        background: 'rgba(4,12,8,0.62)', border: '1.5px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
        fontFamily: inter, fontSize: 38, fontWeight: 650, letterSpacing: -0.5,
      }}>
        {ph.words.map((w, i) => {
          const said = t >= w.start;
          const now = t >= w.start && t <= w.end + 0.05;
          const k = clamp((t - w.start) / 0.12, 0, 1);
          return (
            <span key={i} style={{
              display: 'inline-block', color: now ? '#ffffff' : said ? 'rgba(244,247,242,0.85)' : 'rgba(244,247,242,0.3)',
              transform: `translateY(${said ? (1 - k) * 6 : 6}px)`, textShadow: now ? `0 0 18px ${C.mint}88` : 'none',
            }}>{w.text}</span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Phone rig, tilted about -14 deg yaw, 12 deg pitch, -7 deg roll, floating.
export const PhoneRig: React.FC<{
  x: number; y: number; w?: number; screens: { src: string; at: number }[]; delay?: number; mirror?: boolean; badge?: string;
  children?: React.ReactNode;
}> = ({ x, y, w = 400, screens, delay = 0, mirror = false, badge = 'Example farm · real app', children }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 15, mass: 1.1, stiffness: 90 } });
  const h = w * (1688 / 780);
  const m = mirror ? -1 : 1;
  const float = Math.sin(abs / 34) * 7;
  const yaw = m * (-14 - (1 - p) * 25 + Math.sin(abs / 70) * 1.5);
  const pitch = 12 - (1 - p) * 10;
  const roll = m * (-7 + (1 - p) * 6);
  const L = lightPos(abs);
  const c = lightColor(abs);
  const lit = Math.max(0, 1 - Math.hypot(L.x - (x + w / 2), L.y - (y + h / 2)) / 900);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1800, opacity: clamp(p * 1.5, 0, 1) }}>
      <div style={{ position: 'absolute', left: w * 0.05, right: w * 0.05, bottom: -60, height: 70, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', filter: 'blur(26px)' }} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - p) * 260 + float}px) rotateY(${yaw}deg) rotateX(${pitch}deg) rotateZ(${roll}deg)`, transformStyle: 'preserve-3d' }}>
        <div style={{ position: 'absolute', inset: -50, borderRadius: w * 0.2, background: `radial-gradient(circle, ${rgba(c, 0.25 + lit * 0.2)}, transparent 65%)`, filter: 'blur(30px)' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: w * 0.13, background: 'linear-gradient(145deg, #1c1f1d, #070807)', padding: w * 0.028, boxShadow: `0 50px 120px rgba(0,0,0,.65), inset 0 0 0 2px rgba(255,255,255,0.12), inset 0 0 0 4px #000` }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.105, overflow: 'hidden', background: '#f6eedf' }}>
            {screens.map((sc, i) => {
              const o = i === 0 ? 1 : ramp(f, sc.at, sc.at + 12);
              return <Img key={sc.src + i} src={staticFile(`screens/${sc.src}.png`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: o, transform: `translateY(${(1 - o) * 26}px)` }} />;
            })}
            {/* glass reflection sweeping with the light */}
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${115 + Math.sin(abs / 50) * 15}deg, transparent 30%, rgba(255,255,255,${0.1 + lit * 0.12}) 45%, transparent 60%)` }} />
            <div style={{ position: 'absolute', top: w * 0.025, left: '50%', transform: 'translateX(-50%)', width: w * 0.28, height: w * 0.07, borderRadius: 99, background: '#0a0a0a' }} />
            {children}
          </div>
        </div>
      </div>
      {badge ? (
        <div style={{ position: 'absolute', bottom: -44, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontFamily: inter, fontSize: 16, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: 'rgba(244,247,242,0.7)', background: 'rgba(0,0,0,.55)', border: '1px solid rgba(255,255,255,0.14)', padding: '6px 14px', borderRadius: 999 }}>{badge}</div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Live-data widgets.

// One eased value shared by a dome and its counter: eases out over about 50 frames
// and lands exactly on the number.
export const useHeavy = (delay = 0) => {
  const f = useCurrentFrame();
  return ramp(f, delay, delay + 50);
};

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export const Dome: React.FC<{ value: number; size?: number; color?: string; track?: string; marks?: { at: number; label: string; color: string }[] }> = ({ value, size = 360, color = C.salt, track = 'rgba(255,255,255,0.1)', marks = [] }) => {
  const r = size / 2 - 16;
  const cx = size / 2, cy = size / 2;
  const arc = (frac: number) => {
    const a = Math.PI * (1 - frac);
    return `${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)}`;
  };
  const len = Math.PI * r;
  return (
    <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`} style={{ overflow: 'visible' }}>
      <path d={`M ${arc(0)} A ${r} ${r} 0 0 1 ${arc(1)}`} stroke={track} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M ${arc(0)} A ${r} ${r} 0 0 1 ${arc(1)}`} stroke={color} strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray={`${len * clamp(value, 0, 1)} ${len}`} style={{ filter: `drop-shadow(0 0 12px ${color}aa)` }} />
      {marks.map((mk, i) => {
        const a = Math.PI * (1 - mk.at);
        const x1 = cx + (r - 26) * Math.cos(a), y1 = cy - (r - 26) * Math.sin(a);
        const x2 = cx + (r + 22) * Math.cos(a), y2 = cy - (r + 22) * Math.sin(a);
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={mk.color} strokeWidth={3} />
            <text x={cx + (r + 46) * Math.cos(a)} y={cy - (r + 46) * Math.sin(a)} fill={mk.color} fontSize={17} fontWeight={700} fontFamily="Inter" textAnchor="middle">{mk.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export const Bars: React.FC<{ data: { label: string; value: number; color: string; note?: string }[]; max: number; delay?: number; height?: number; width?: number; unit?: string; prefix?: string; hideValue?: boolean }> = ({ data, max, delay = 0, height = 220, width = 420, unit = '', prefix = '', hideValue }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bw = width / data.length;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 0, height: height + 60, width }}>
      {data.map((d, i) => {
        const p = spring({ frame: f - delay - i * 3, fps, config: { damping: 9, stiffness: 120, mass: 0.9 } }); // bounce about 0.3
        const hh = (d.value / max) * height * p;
        return (
          <div key={i} style={{ width: bw, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: d.color, opacity: hideValue ? 0 : clamp(p, 0, 1) }}>{prefix}{fmt(d.value * clamp(p, 0, 1))}{unit}</div>
            <div style={{ width: bw * 0.56, height: Math.max(0, hh), borderRadius: 12, background: `linear-gradient(180deg, ${d.color}, ${d.color}55)`, boxShadow: `0 0 24px ${d.color}55` }} />
            <div style={{ fontSize: 17, fontWeight: 600, color: 'rgba(244,247,242,0.7)', textAlign: 'center', lineHeight: 1.2, height: 42 }}>{d.label}</div>
          </div>
        );
      })}
    </div>
  );
};

// A line drawn over about 70 frames.
export const Line: React.FC<{ pts: number[]; w: number; h: number; color: string; delay?: number; dur?: number; max: number; dash?: boolean }> = ({ pts, w, h, color, delay = 0, dur = 70, max, dash }) => {
  const f = useCurrentFrame();
  const k = ramp(f, delay, delay + dur);
  const xy = pts.map((v, i) => [(i / (pts.length - 1)) * w, h - (v / max) * h]);
  const d = xy.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  let len = 0;
  for (let i = 1; i < xy.length; i++) len += Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]);
  return (
    <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={dash ? undefined : `${len * k} ${len}`} opacity={dash ? k : 1} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
  );
};

export const Ring: React.FC<{ frac: number; size?: number; color?: string; children?: React.ReactNode }> = ({ frac, size = 180, color = C.mint, children }) => {
  const r = size / 2 - 12;
  const len = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.1)" strokeWidth={14} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={`${len * clamp(frac, 0, 1)} ${len}`} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>{children}</div>
    </div>
  );
};

// A glossy gel bead.
export const Bead: React.FC<{ size: number; color?: string; style?: React.CSSProperties }> = ({ size, color = C.date, style }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%',
    background: `radial-gradient(circle at 34% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.35) 12%, ${color}cc 38%, ${color}88 70%, rgba(40,20,5,0.9) 100%)`,
    boxShadow: `0 ${size * 0.12}px ${size * 0.3}px rgba(0,0,0,0.5), inset 0 ${-size * 0.08}px ${size * 0.16}px rgba(255,255,255,0.18), 0 0 ${size * 0.4}px ${color}44`,
    ...style,
  }} />
);

// Jelly bottom sheet: rises on a spring and stretches with its speed, keeping its volume.
export const JellySheet: React.FC<{ x: number; y: number; w: number; h: number; delay?: number; children?: React.ReactNode }> = ({ x, y, w, h, delay = 0, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cfg = { damping: 13, stiffness: 120, mass: 1 };
  const p = spring({ frame: f - delay, fps, config: cfg });
  const p2 = spring({ frame: f - delay - 1, fps, config: cfg });
  const v = Math.abs(p - p2);
  const st = clamp(v * 1.6, 0, 0.12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateY(${(1 - p) * (1080 - y + 40)}px) scale(${1 / (1 + st)}, ${1 + st})`, transformOrigin: '50% 100%' }}>
      <GlassCard x={0} y={0} w={w} h={h} delay={-999} z={0.8} r={34} ox={x} oy={y}>{children}</GlassCard>
    </div>
  );
};
