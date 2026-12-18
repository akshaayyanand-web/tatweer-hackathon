import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Backdrop, Words, Pill, Phone, Logo, Glass, ease, useIn } from '../components';
import { C, gradText, kufi } from '../theme';

// 5. Reveal: the app is the gel's salt coach.
export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = useIn(30, 12);
  return (
    <Backdrop hue="mint">
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 150px', gap: 80 }}>
        <div style={{ flex: 1 }}>
          <Words text="So we built its salt coach." size={84} delay={4} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 50, opacity: logo, transform: `scale(${0.7 + logo * 0.3})`, transformOrigin: 'left center' }}>
            <Logo size={120} />
            <div>
              <div style={{ fontSize: 110, fontWeight: 900, letterSpacing: -4, ...gradText('#ffffff', C.mint) }}>Mizan</div>
              <div style={{ fontFamily: kufi, fontSize: 40, color: C.muted, marginTop: -10 }}>ميزان</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 50, flexWrap: 'wrap' }}>
            <Pill delay={55}>Free</Pill>
            <Pill delay={61} color={C.water}>Any phone, no install</Pill>
            <Pill delay={67} color={C.sand}>English + <span style={{ fontFamily: kufi }}>عربي</span></Pill>
            <Pill delay={73} color={C.muted}>Data stays on the phone</Pill>
          </div>
        </div>
        <Phone src={['gel-top', 'gel-batch']} delay={14} width={420} swapEvery={95} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.35 * (1 - ease(frame, 0, 10)) }} />
    </Backdrop>
  );
};

// 6. One feature: text on one side, a real screen on the other.
export const Feature: React.FC<{ n: string; kicker: string; title: string; lines: string[]; screens: string[]; glow?: string; flip?: boolean; badge?: string }> = ({ n, kicker, title, lines, screens, glow = C.mint, flip, badge = 'Example farm · real app' }) => {
  const frame = useCurrentFrame();
  return (
    <Backdrop hue={glow === C.salt ? 'salt' : glow === C.water ? 'water' : 'mint'}>
      <AbsoluteFill style={{ flexDirection: flip ? 'row-reverse' : 'row', alignItems: 'center', padding: '0 150px', gap: 120 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: C.bg, background: glow, borderRadius: 14, padding: '6px 16px', opacity: ease(frame, 0, 12) }}>{n}</div>
            <Pill color={glow} delay={3}>{kicker}</Pill>
          </div>
          <div style={{ height: 30 }} />
          <Words text={title} size={80} delay={8} />
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {lines.map((l, i) => {
              const p = ease(frame, 30 + i * 12, 50 + i * 12);
              return (
                <div key={i} style={{ display: 'flex', gap: 18, alignItems: 'flex-start', fontSize: 36, lineHeight: 1.3, color: C.muted, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
                  <span style={{ color: glow, fontWeight: 900 }}>✓</span><span>{l}</span>
                </div>
              );
            })}
          </div>
        </div>
        <Phone src={screens} delay={6} width={420} tilt={flip ? 12 : -12} glow={glow} swapEvery={90} badge={badge} />
      </AbsoluteFill>
    </Backdrop>
  );
};

// 7. Where the water goes: RO water soaks the gel; a gel-aware mix waters the field.
const Node: React.FC<{ x: number; y: number; w?: number; title: string; sub?: string; color: string; delay: number; big?: boolean }> = ({ x, y, w = 300, title, sub, color, delay, big }) => {
  const p = useIn(delay);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, padding: '22px 26px', borderRadius: 26, background: `${color}14`, border: `2px solid ${color}88`,
      boxShadow: `0 0 50px ${color}33`, opacity: p, transform: `scale(${0.8 + p * 0.2})`,
    }}>
      <div style={{ fontSize: big ? 38 : 32, fontWeight: 800, color }}>{title}</div>
      {sub ? <div style={{ fontSize: 24, color: C.muted, marginTop: 6, lineHeight: 1.3 }}>{sub}</div> : null}
    </div>
  );
};

export const Flow: React.FC = () => {
  const frame = useCurrentFrame();
  const paths: { d: string; color: string; delay: number }[] = [
    { d: 'M 420 560 C 520 560 520 560 600 560', color: C.salt, delay: 20 },
    { d: 'M 900 560 C 1000 560 1000 330 1110 330', color: C.water, delay: 40 },
    { d: 'M 900 560 C 1000 560 1000 770 1110 770', color: C.water, delay: 55 },
    { d: 'M 270 640 C 270 880 700 880 1110 820', color: C.salt, delay: 55 },
    { d: 'M 1430 770 C 1500 770 1500 770 1560 770', color: C.mint, delay: 90 },
  ];
  return (
    <Backdrop hue="water">
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 70 }}>
        <Words text="Low-salt water, where the gel needs it." size={70} delay={0} style={{ justifyContent: 'center' }} />
      </AbsoluteFill>
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        {paths.map((p, i) => {
          const t = ease(frame, p.delay, p.delay + 30);
          return (
            <g key={i}>
              <path d={p.d} stroke={p.color} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} opacity={0.8} />
              {t >= 1 ? <path d={p.d} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.04 0.96" strokeDashoffset={-((frame - p.delay) / 45) % 1} opacity={0.9} /> : null}
            </g>
          );
        })}
      </svg>
      <Node x={120} y={480} title="Salty well" sub="6,000 ppm (example)" color={C.salt} delay={8} />
      <Node x={600} y={480} title="RO unit" sub="measured with a bucket test" color={C.water} delay={22} />
      <Node x={1110} y={250} w={420} title="Soak the gel in RO water" sub="300 ppm: the least salty water on the farm" color={C.water} delay={45} />
      <Node x={1110} y={690} w={320} title="Gel-aware mix" sub="RO water + some well water" color={C.mint} delay={62} />
      <Node x={1560} y={700} w={300} title="Field" color={C.mint} delay={95} big />
      <div style={{ position: 'absolute', left: 1566, top: 816, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {['Safe for the crop (FAO limit)', 'Safe for the gel (your own test)'].map((s, i) => (
          <div key={s} style={{ fontSize: 24, color: C.text, opacity: ease(frame, 110 + i * 12, 125 + i * 12), display: 'flex', gap: 10 }}><span style={{ color: C.mint }}>✓</span>{s}</div>
        ))}
      </div>
    </Backdrop>
  );
};

// 8. Everything else in the app.
export const Everything: React.FC = () => {
  const chips = [
    ['🪣', 'Bucket test + stopwatch'], ['🌴', '10 crops, FAO salt limits'], ['📈', 'Weekly RO + well check'], ['🗺️', 'Shared well-salt map'],
    ['💬', 'WhatsApp in one tap'], ['🧪', 'Gel batch fixer'], ['⚖️', 'Gel-aware mix'], ['🔒', 'Data stays on the phone'],
  ];
  return (
    <Backdrop hue="mint">
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 60 }}>
        <div style={{ width: 860 }}>
          <Words text="One free app. The whole water story." size={74} delay={0} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 44 }}>
            {chips.map(([e, t], i) => (
              <Glass key={t} delay={14 + i * 5} style={{ padding: '22px 24px', borderRadius: 20, display: 'flex', gap: 16, alignItems: 'center', fontSize: 28, fontWeight: 600 }}>
                <span style={{ fontSize: 34 }}>{e}</span>{t}
              </Glass>
            ))}
          </div>
        </div>
        <div style={{ flex: 1, position: 'relative', height: 900 }}>
          <Phone src="farm" width={300} delay={10} tilt={-14} style={{ position: 'absolute', left: 0, top: 140 }} glow={C.water} />
          <Phone src="gel-plan-ar" width={330} delay={20} tilt={0} style={{ position: 'absolute', left: 200, top: 60, zIndex: 2 }} />
          <Phone src="map" width={300} delay={30} tilt={14} style={{ position: 'absolute', left: 430, top: 140 }} glow={C.salt} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

// 9. Built with real people.
export const Testers: React.FC = () => {
  const people = [
    ['School garden keeper', 'Needed the bucket test explained.', 'Picture guide + stopwatch'],
    ['Borewell farm owner', 'Needs proof before trusting a mix.', '"Why this mix is safe" + 10 crops'],
    ['Chemistry teacher', 'Our first gel came out runny.', 'Batch fixer + salt test + pot test'],
  ];
  return (
    <Backdrop hue="sand">
      <AbsoluteFill style={{ alignItems: 'center', padding: '110px 120px 0' }}>
        <Pill color={C.sand}>TESTED WITH REAL PEOPLE</Pill>
        <div style={{ height: 24 }} />
        <Words text="Every feature came from someone's feedback." size={68} delay={4} style={{ justifyContent: 'center' }} />
        <div style={{ display: 'flex', gap: 34, marginTop: 70 }}>
          {people.map(([who, said, built], i) => (
            <Glass key={who} delay={24 + i * 10} style={{ width: 520, minHeight: 380 }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.sand, letterSpacing: 1, textTransform: 'uppercase' }}>{who}</div>
              <div style={{ fontSize: 38, fontWeight: 600, marginTop: 22, lineHeight: 1.25 }}>{said}</div>
              <div style={{ height: 1, background: C.line, margin: '30px 0' }} />
              <div style={{ fontSize: 22, color: C.muted, fontWeight: 600, letterSpacing: 1 }}>SO WE BUILT</div>
              <div style={{ fontSize: 32, color: C.mint, fontWeight: 700, marginTop: 10, lineHeight: 1.25 }}>{built}</div>
            </Glass>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

// 10. Close.
export const Close: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = useIn(0, 11);
  return (
    <Backdrop hue="mint">
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ transform: `scale(${0.6 + logo * 0.4})`, opacity: logo }}><Logo size={150} /></div>
        <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -6, marginTop: 30, ...gradText(C.mint, C.water), opacity: ease(frame, 8, 24) }}>Mizan Gel</div>
        <Words text="Hold water in the sand. Keep the salt away." size={54} weight={600} delay={18} style={{ justifyContent: 'center' }} />
        <div style={{ fontFamily: kufi, fontSize: 42, color: C.muted, marginTop: 18, opacity: ease(frame, 34, 50), direction: 'rtl' }}>امسك الماء في الرمل، وأبعد الملح</div>
        <div style={{ marginTop: 56, fontSize: 36, fontWeight: 700, padding: '18px 34px', borderRadius: 999, border: `2px solid ${C.mint}`, color: C.mint, background: `${C.mint}14`, opacity: ease(frame, 45, 60), boxShadow: `0 0 ${30 + Math.sin(frame / 8) * 14}px ${C.mint}55` }}>
          akshaayyanand-web.github.io/tatweer-hackathon/app
        </div>
        <div style={{ marginTop: 34, fontSize: 24, color: C.muted, opacity: ease(frame, 60, 75) }}>
          Tatweer Hackathon · Track 1: Environment · The gel is a prototype, still being tested
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
