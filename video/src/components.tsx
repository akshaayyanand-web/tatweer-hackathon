import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { C, inter } from './theme';

// Springy 0 -> 1 that starts at `delay` frames.
export const useIn = (delay = 0, damping = 14, mass = 0.8) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass } });
};

// Dark backdrop: soft drifting glow orbs and a faint grid, like a SaaS launch page.
export const Backdrop: React.FC<{ hue?: 'mint' | 'water' | 'salt' | 'sand'; children?: React.ReactNode }> = ({ hue = 'mint', children }) => {
  const frame = useCurrentFrame();
  const main = { mint: C.mint, water: C.water, salt: C.salt, sand: C.date }[hue];
  const x1 = 30 + Math.sin(frame / 70) * 8, y1 = 30 + Math.cos(frame / 90) * 6;
  const x2 = 72 + Math.cos(frame / 80) * 7, y2 = 70 + Math.sin(frame / 60) * 6;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: inter, color: C.text, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x1}% ${y1}%, ${main}33 0%, transparent 42%), radial-gradient(circle at ${x2}% ${y2}%, ${C.water}26 0%, transparent 40%), linear-gradient(160deg, ${C.bg2}, ${C.bg})` }} />
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
        backgroundSize: '80px 80px', backgroundPosition: `0 ${frame * 0.4}px`, opacity: 0.18,
        maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
      }} />
      {children}
    </AbsoluteFill>
  );
};

// Words rise in one after another, with a little blur.
export const Words: React.FC<{ text: string; delay?: number; size?: number; weight?: number; style?: React.CSSProperties; stagger?: number; color?: string; gradient?: [string, string] }> = ({ text, delay = 0, size = 72, weight = 800, style, stagger = 3, color, gradient }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ fontSize: size, fontWeight: weight, letterSpacing: -size * 0.03, lineHeight: 1.08, display: 'flex', flexWrap: 'wrap', gap: `0 ${size * 0.26}px`, ...style }}>
      {text.split(' ').map((w, i) => {
        const p = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 16, mass: 0.7 } });
        return (
          <span key={i} style={{
            display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * size * 0.6}px)`, filter: `blur(${(1 - p) * 10}px)`,
            color, ...(gradient ? { backgroundImage: `linear-gradient(100deg, ${gradient[0]}, ${gradient[1]})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : {}),
          }}>{w}</span>
        );
      })}
    </div>
  );
};

export const Pill: React.FC<{ children: React.ReactNode; color?: string; delay?: number; style?: React.CSSProperties }> = ({ children, color = C.mint, delay = 0, style }) => {
  const p = useIn(delay);
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 999,
      border: `1.5px solid ${color}66`, background: `${color}1a`, color, fontSize: 24, fontWeight: 600, letterSpacing: 0.5,
      opacity: p, transform: `scale(${0.8 + p * 0.2})`, ...style,
    }}>{children}</div>
  );
};

// A phone showing a real app screenshot, with optional 3D tilt and a glow behind it.
export const Phone: React.FC<{ src: string | string[]; width?: number; delay?: number; tilt?: number; glow?: string; swapEvery?: number; badge?: string; style?: React.CSSProperties }> = ({ src, width = 430, delay = 0, tilt = -12, glow = C.mint, swapEvery = 60, badge, style }) => {
  const frame = useCurrentFrame();
  const p = useIn(delay, 15, 1);
  const list = Array.isArray(src) ? src : [src];
  const h = width * (1688 / 780);
  const float = Math.sin((frame - delay) / 28) * 8;
  const rot = tilt * (1 - p) * 1.6 + tilt * 0.35 + Math.sin(frame / 60) * 2;
  return (
    <div style={{ position: 'relative', width, height: h, transform: `perspective(1800px) translateY(${(1 - p) * 300 + float}px) rotateY(${rot}deg) rotateX(${4 * (1 - p)}deg)`, opacity: Math.min(1, p * 1.5), ...style }}>
      <div style={{ position: 'absolute', inset: -60, background: `radial-gradient(circle, ${glow}55, transparent 65%)`, filter: 'blur(30px)' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: width * 0.13, background: '#0d0d0d', padding: width * 0.03, boxShadow: '0 40px 120px rgba(0,0,0,.6), inset 0 0 0 2px #2a2a2a' }}>
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: width * 0.105, overflow: 'hidden', background: '#f6eedf' }}>
          {list.map((s, i) => {
            const local = frame - delay - i * swapEvery;
            const o = i === 0 ? 1 : interpolate(local, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return <Img key={s} src={staticFile(`screens/${s}.png`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: o, transform: `translateY(${(1 - o) * 30}px)` }} />;
          })}
          <div style={{ position: 'absolute', top: width * 0.025, left: '50%', transform: 'translateX(-50%)', width: width * 0.28, height: width * 0.07, borderRadius: 99, background: '#0d0d0d' }} />
        </div>
      </div>
      {badge ? <div style={{ position: 'absolute', bottom: -26, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 18, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: C.muted, background: 'rgba(0,0,0,.55)', border: `1px solid ${C.line}`, padding: '6px 14px', borderRadius: 999 }}>{badge}</div> : null}
    </div>
  );
};

export const Logo: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <Img src={staticFile('mizan.svg')} style={{ width: size, height: size, borderRadius: size * 0.22, boxShadow: `0 0 60px ${C.mint}55` }} />
);

// Glass card with a gentle pop-in.
export const Glass: React.FC<{ delay?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay = 0, style, children }) => {
  const p = useIn(delay);
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.line}`, borderRadius: 28, padding: 32, backdropFilter: 'blur(10px)',
      opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + p * 0.06})`, ...style,
    }}>{children}</div>
  );
};

export const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 1, 0.36, 1) });
