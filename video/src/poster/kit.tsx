// Poster kit: flat colour fields, very big type, lines that slide up out of a mask,
// flat phone screens and a plain touch dot. No glows, no glass, no cards.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { inter } from '../theme';
import { CAPTIONS, FPS, SCENES, SceneId } from '../glass/timeline';

export const P = {
  ink: '#121412',
  cream: '#f2ede2',
  sand: '#e2c58c',
  palm: '#0f3b2c',
  red: '#c23a1c',
  blue: '#1a45a0',
  amber: '#d88a2c',
  leaf: '#9fd9a8',
};

// Each scene's background, text colour and accent.
export const LOOK: Record<SceneId, { bg: string; fg: string; ac: string }> = {
  open: { bg: P.ink, fg: P.cream, ac: P.sand },
  sand: { bg: P.sand, fg: P.ink, ac: P.blue },
  salt: { bg: P.ink, fg: P.cream, ac: P.red },
  gel: { bg: P.palm, fg: P.cream, ac: P.sand },
  catch: { bg: P.red, fg: P.cream, ac: P.ink },
  app: { bg: P.cream, fg: P.ink, ac: P.palm },
  batch: { bg: P.sand, fg: P.ink, ac: P.red },
  saltTest: { bg: P.ink, fg: P.cream, ac: P.red },
  pot: { bg: P.blue, fg: P.cream, ac: P.sand },
  plan: { bg: P.cream, fg: P.ink, ac: P.palm },
  coach: { bg: P.palm, fg: P.cream, ac: P.sand },
  people: { bg: P.sand, fg: P.ink, ac: P.palm },
  shop: { bg: P.cream, fg: P.ink, ac: P.red },
  next: { bg: P.ink, fg: P.cream, ac: P.sand },
  finale: { bg: P.palm, fg: P.cream, ac: P.sand },
};

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.7, 0, 0.2, 1);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, ease = easeOut) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// ---------------------------------------------------------------------------
// Scene wrapper. The new scene wipes up over the old one with a hard edge, always upward;
// the old one keeps going and is pushed up a little underneath. A slow push-in keeps it alive.
export const WIPE = 14;
export const Scene: React.FC<{ id: SceneId; dur: number; first?: boolean; children: React.ReactNode }> = ({ id, dur, first, children }) => {
  const f = useCurrentFrame();
  const k = first ? 1 : ramp(f, 0, WIPE, 0, 1, easeInOut);
  const out = ramp(f, dur - WIPE, dur, 0, 1, easeInOut);
  const push = 1 + 0.025 * (f / dur);
  return (
    <AbsoluteFill style={{ clipPath: k < 1 ? `inset(${(1 - k) * 100}% 0 0 0)` : undefined, background: LOOK[id].bg }}>
      <AbsoluteFill style={{ transform: `translateY(${(1 - k) * 160 - out * 120}px) scale(${push})`, color: LOOK[id].fg, fontFamily: inter }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Big type. Each line slides up out of its own mask; *word* is set in the accent colour.
export const Lines: React.FC<{
  lines: string[]; x: number; y: number; size?: number; delay?: number; weight?: number; ac?: string;
  align?: 'left' | 'center'; w?: number; gap?: number; color?: string; stagger?: number; delays?: number[];
}> = ({ lines, x, y, size = 150, delay = 0, weight = 800, ac, align = 'left', w = 1680, gap = 0.98, color, stagger = 3, delays }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, letterSpacing: -size * 0.045, lineHeight: gap, color }}>
      {lines.map((line, i) => {
        const d = delays ? delays[i] : delay + i * stagger;
        const p = ramp(f, d, d + 16);
        return (
          <div key={i} style={{ overflow: 'hidden', paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}>
            <div style={{ transform: `translateY(${(1 - p) * 110}%)` }}>
              {line.split(/(\*[^*]+\*)/).map((part, j) =>
                part.startsWith('*') ? <span key={j} style={{ color: ac }}>{part.slice(1, -1)}</span> : <span key={j}>{part}</span>)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Plain supporting text that rises in.
export const Say: React.FC<{ children: React.ReactNode; x: number; y: number; at: number; size?: number; w?: number; style?: React.CSSProperties }> = ({ children, x, y, at, size = 40, w = 900, style }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 500, lineHeight: 1.25, letterSpacing: -size * 0.015, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>{children}</div>
  );
};

// The honest small print: "Example data" and the like.
export const Small: React.FC<{ children: React.ReactNode; x: number; y: number; at?: number; align?: 'left' | 'right' }> = ({ children, x, y, at = 0, align = 'left' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, fontSize: 24, fontWeight: 500, opacity: 0.6 * ramp(f, at, at + 12) }}>{children}</div>
  );
};

// A count-up number that lands exactly on its value.
export const useCount = (at: number, dur = 45) => {
  const f = useCurrentFrame();
  return ramp(f, at, at + dur);
};

// ---------------------------------------------------------------------------
// A flat phone: the real app screen, straight on, slid up from below the frame.
export const Phone: React.FC<{ x: number; y: number; w?: number; screens: { src: string; at: number }[]; delay?: number }> = ({ x, y, w = 400, screens, delay = 0 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, delay, delay + 26);
  const h = w * (1688 / 780);
  const pad = w * 0.035;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w + pad * 2, height: h + pad * 2, transform: `translateY(${(1 - p) * 900}px)`, borderRadius: w * 0.13, background: '#0b0c0b', padding: pad }}>
      <div style={{ position: 'relative', width: w, height: h, borderRadius: w * 0.1, overflow: 'hidden', background: '#f6eedf' }}>
        {screens.map((sc, i) => {
          const o = i === 0 ? 1 : ramp(f, sc.at, sc.at + 16);
          return <Img key={sc.src + i} src={staticFile(`screens/${sc.src}.png`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `translateY(${(1 - o) * 100}%)` }} />;
        })}
        <div style={{ position: 'absolute', top: w * 0.025, left: '50%', transform: 'translateX(-50%)', width: w * 0.28, height: w * 0.07, borderRadius: 99, background: '#0b0c0b' }} />
      </div>
    </div>
  );
};

// A plain touch dot. Keys are scene frames; it eases between them in straight lines.
export const Touch: React.FC<{ keys: { t: number; x: number; y: number }[]; presses?: number[]; hideAfter?: number; color?: string }> = ({ keys, presses = [], hideAfter, color = P.ink }) => {
  const f = useCurrentFrame();
  let x = keys[0].x, y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f >= a.t && f <= b.t) {
      const k = Easing.bezier(0.45, 0, 0.2, 1)((f - a.t) / Math.max(1, b.t - a.t));
      x = a.x + (b.x - a.x) * k; y = a.y + (b.y - a.y) * k;
    } else if (f > b.t) { x = b.x; y = b.y; }
  }
  const appear = ramp(f, keys[0].t - 8, keys[0].t + 4);
  const gone = hideAfter !== undefined ? ramp(f, hideAfter, hideAfter + 8) : 0;
  let sq = 0, ring = -1;
  for (const p of presses) {
    const k = f - p;
    if (k >= -3 && k < 7) sq = Math.max(sq, Math.sin(((k + 3) / 10) * Math.PI));
    if (k >= 0 && k < 18) ring = k;
  }
  const r = 22;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: appear * (1 - gone) }}>
      {ring >= 0 ? <div style={{ position: 'absolute', left: x - r - ring * 3, top: y - r - ring * 3, width: 2 * r + ring * 6, height: 2 * r + ring * 6, borderRadius: '50%', border: `3px solid ${color}`, opacity: 1 - ring / 18 }} /> : null}
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, opacity: 0.85, transform: `scale(${1 - 0.25 * sq})` }} />
    </div>
  );
};

// A flat bead: one colour, one soft highlight. No gloss, no glow.
export const Bead: React.FC<{ size: number; color?: string }> = ({ size, color = P.amber }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: color, position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: '18%', top: '14%', width: '34%', height: '24%', borderRadius: '50%', background: 'rgba(255,255,255,0.45)', transform: 'rotate(-30deg)' }} />
    <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: `inset ${-size * 0.08}px ${-size * 0.1}px 0 rgba(0,0,0,0.16)` }} />
  </div>
);

// ---------------------------------------------------------------------------
// Captions: plain words at the bottom, in the scene's own colours. The word being said is full
// strength, words already said are a little softer, the rest are faint.
const sceneAt = (t: number): SceneId => {
  const ids = Object.keys(SCENES) as SceneId[];
  let cur = ids[0];
  for (const id of ids) if (t >= SCENES[id].from) cur = id;
  return cur;
};
export const Captions: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const ph = CAPTIONS.find(p => t >= p.start - 0.08 && t <= p.end + 0.3);
  if (!ph) return null;
  const look = LOOK[sceneAt(t)];
  const inA = ramp(t, ph.start - 0.08, ph.start + 0.06);
  const outA = ramp(t, ph.end + 0.15, ph.end + 0.3);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 52, display: 'flex', justifyContent: 'center', opacity: inA * (1 - outA) }}>
      <div style={{ display: 'flex', gap: 11, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1500, padding: '10px 22px', borderRadius: 8, background: look.fg, fontFamily: inter, fontSize: 34, fontWeight: 600, letterSpacing: -0.5 }}>
        {ph.words.map((w, i) => {
          const said = t >= w.start;
          const now = said && t <= w.end + 0.05;
          return <span key={i} style={{ color: look.bg, opacity: now ? 1 : said ? 0.8 : 0.35 }}>{w.text}</span>;
        })}
      </div>
    </div>
  );
};
