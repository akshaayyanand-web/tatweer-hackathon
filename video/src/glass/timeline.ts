// One timeline drives the whole glass video: scenes, voiceover clips, captions,
// cursor moves, sound cues and the colour of the travelling light.
// Change a number here and everything that depends on it moves with it.
import words from '../../audio-src/words-take-a.json';
import shopWords from '../../audio-src/words-shop.json';
import nextWords from '../../audio-src/words-next.json';

export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

// ---- Voiceover (ElevenLabs, voice "Tobi") --------------------------------
// vo-main.mp3 is take A cut at 70.72 s. The ending clips were re-recorded after our
// chemistry teacher's second try formed beads, and after the farm supply shop interview.
const SHOP_AT = 87.75;
const NEXT_AT = 101.25;
const FINALE_AT = 114.26;
export const VO_START = 1.8; // seconds: the cold open is dry, the voice comes in after the Start press
export const VO = [
  { file: 'vo-main.mp3', at: VO_START, dur: 70.72 },
  { file: 'vo-end1.mp3', at: 72.9, dur: 14.45 },
  { file: 'vo-shop.mp3', at: SHOP_AT, dur: 13.01 },
  { file: 'vo-end2.mp3', at: NEXT_AT, dur: 12.51 },
  { file: 'vo-end3.mp3', at: FINALE_AT, dur: 4.83 },
];

export const TOTAL_SEC = 120.9; // the music track runs out at 121.2 s
export const TOTAL = s(TOTAL_SEC);

// ---- Scenes (start = when its paragraph is spoken) ------------------------
const P = (t: number) => VO_START + t; // paragraph time in vo-main -> video time
export const SCENES = {
  open: { from: 0, to: P(0) },
  sand: { from: P(0), to: P(8.12) },
  salt: { from: P(8.12), to: P(15.16) },
  gel: { from: P(15.16), to: P(22.24) },
  catch: { from: P(22.24), to: P(27.92) },
  app: { from: P(27.92), to: P(35.36) },
  batch: { from: P(35.36), to: P(42.08) },
  saltTest: { from: P(42.08), to: P(49.04) },
  pot: { from: P(49.04), to: P(55.88) },
  plan: { from: P(55.88), to: P(63.12) },
  coach: { from: P(63.12), to: 72.9 },
  people: { from: 72.9, to: SHOP_AT },
  shop: { from: SHOP_AT, to: NEXT_AT },
  next: { from: NEXT_AT, to: FINALE_AT },
  finale: { from: FINALE_AT, to: TOTAL_SEC },
} as const;
export type SceneId = keyof typeof SCENES;
export const OVERLAP = 14; // frames a scene keeps playing while it leaves

// ---- Captions --------------------------------------------------------------
export type Word = { text: string; start: number; end: number };
export type Phrase = { words: Word[]; start: number; end: number };

const clean = (list: { text: string; start: number; end: number; type?: string }[]): Word[] => {
  const out: Word[] = [];
  const w = list.filter(x => (x.type ?? 'word') === 'word');
  for (let i = 0; i < w.length; i++) {
    const start = w[i].start;
    let t = w[i].text.replace(/Meezan/g, 'Mizan');
    let end = w[i].end;
    if (t === 'R' && w[i + 1] && /^O\b/.test(w[i + 1].text)) { // "R O" was spelled out for the voice
      t = 'RO' + w[i + 1].text.slice(1);
      end = w[i + 1].end;
      i++;
    }
    out.push({ text: t, start, end });
  }
  return out;
};

// Sentences first; long sentences break at commas, then into even chunks of up to 8 words.
const toPhrases = (ws: Word[], offset: number, maxWords = 8): Phrase[] => {
  const shifted = ws.map(w => ({ ...w, start: w.start + offset, end: w.end + offset }));
  const sentences: Word[][] = [];
  let cur: Word[] = [];
  for (const w of shifted) {
    cur.push(w);
    if (/[.?!]$/.test(w.text)) { sentences.push(cur); cur = []; }
  }
  if (cur.length) sentences.push(cur);
  const chunks: Word[][] = [];
  for (const sen of sentences) {
    if (sen.length <= maxWords) { chunks.push(sen); continue; }
    const clauses: Word[][] = [];
    let c: Word[] = [];
    for (const w of sen) { c.push(w); if (/,$/.test(w.text)) { clauses.push(c); c = []; } }
    if (c.length) clauses.push(c);
    let acc: Word[] = [];
    for (const cl of clauses) {
      if (acc.length && acc.length + cl.length > maxWords) { chunks.push(acc); acc = []; }
      if (cl.length > maxWords) {
        const n = Math.ceil(cl.length / maxWords), size = Math.ceil(cl.length / n);
        for (let i = 0; i < cl.length; i += size) chunks.push(cl.slice(i, i + size));
      } else acc = acc.concat(cl);
    }
    if (acc.length) chunks.push(acc);
  }
  return chunks.map(ch => ({ words: ch, start: ch[0].start, end: ch[ch.length - 1].end }));
};

// Spread words evenly across a phrase when we only know where the phrase starts and ends.
const even = (text: string, start: number, end: number, offset: number): Phrase => {
  const parts = text.split(' ');
  const step = (end - start) / parts.length;
  const ws = parts.map((t, i) => ({ text: t, start: offset + start + i * step, end: offset + start + (i + 1) * step }));
  return { words: ws, start: offset + start, end: offset + end };
};

const mainWords = clean((words as { words: { text: string; start: number; end: number; type?: string }[] }).words)
  .filter(w => w.start < 70.7);

export const CAPTIONS: Phrase[] = [
  ...toPhrases(mainWords, VO_START),
  even('Every feature came from real people.', 0, 2.36, 72.9),
  even('A school garden keeper.', 2.82, 4.08, 72.9),
  even('A farm owner who relies on borewells.', 4.43, 6.72, 72.9),
  even('And a chemistry teacher.', 7.01, 8.42, 72.9),
  even('Her first try came out as a thick liquid.', 8.82, 11.27, 72.9),
  even('When she made it again, it formed beads.', 11.71, 14.25, 72.9),
  ...toPhrases(clean(shopWords.words), SHOP_AT),
  ...toPhrases(clean(nextWords.words), NEXT_AT),
  // no captions in the finale: the tagline is already on screen
];

// ---- Sound cues (one line each) -------------------------------------------
export type Cue = { file: string; at: number; vol: number };
const PRESS_AT = 1.1;
export const PRESS_FRAME = s(PRESS_AT);
const swishes = (Object.keys(SCENES) as SceneId[]).slice(1).map(k => ({ file: 'swish.mp3', at: SCENES[k].from - 0.25, vol: 0.32 }));
export const CUES: Cue[] = [
  { file: 'press.mp3', at: PRESS_AT, vol: 1 }, // the loudest moment, landing in silence
  ...swishes,
  // beads drop in while "Mizan Gel" is named
  { file: 'pop.mp3', at: P(16.3), vol: 0.5 },
  { file: 'pop.mp3', at: P(16.55), vol: 0.42 },
  { file: 'pop.mp3', at: P(16.8), vol: 0.34 },
  { file: 'pop.mp3', at: P(17.05), vol: 0.28 },
  // riser lands on the app reveal, then the whoosh
  { file: 'riser.mp3', at: SCENES.app.from - 1.25, vol: 0.55 },
  // cursor taps
  { file: 'tap.mp3', at: P(39.75), vol: 0.55 }, // "runny"
  { file: 'tap.mp3', at: P(55.88) + 112 / FPS, vol: 0.5 }, // grab the mix slider
  // RO coach: four taps that fade, one per tool
  { file: 'tap.mp3', at: P(65.8), vol: 0.55 },
  { file: 'tap.mp3', at: P(66.8), vol: 0.42 },
  { file: 'tap.mp3', at: P(67.85), vol: 0.32 },
  { file: 'tap.mp3', at: P(68.9), vol: 0.24 },
  // second try formed beads
  { file: 'pop.mp3', at: 72.9 + 13.6, vol: 0.55 },
  { file: 'pop.mp3', at: 72.9 + 13.85, vol: 0.4 },
  // the shop's three questions land one by one
  { file: 'tap.mp3', at: SHOP_AT + 6.24, vol: 0.4 },
  { file: 'tap.mp3', at: SHOP_AT + 8.16, vol: 0.34 },
  { file: 'tap.mp3', at: SHOP_AT + 10.56, vol: 0.28 },
  { file: 'press.mp3', at: SCENES.finale.from + 0.05, vol: 0.45 },
];

// Music comes in right after the Start press, sits under the voice and fades over the last second.
export const MUSIC_IN = s(PRESS_AT + 0.12);
export const musicVolume = (f: number) => {
  const inF = Math.min(1, Math.max(0, (f - MUSIC_IN) / 18));
  const out = Math.min(1, Math.max(0, (TOTAL - f) / FPS));
  // a little lift in the breath before the finale, and after the last line
  const sec = f / FPS;
  const lift = sec > SCENES.finale.from + 4.85 ? 0.34 : 0.2;
  return inF * out * lift;
};

// ---- Travelling light -------------------------------------------------------
// Colour journey: green (open) -> teal -> violet -> muted periwinkle (finale).
const STOPS: [number, [number, number, number]][] = [
  [0, [91, 227, 166]],
  [SCENES.app.from, [91, 227, 166]],
  [SCENES.batch.from, [64, 214, 206]],
  [SCENES.plan.from, [64, 214, 206]],
  [SCENES.coach.from, [160, 120, 255]],
  [SCENES.people.to, [160, 120, 255]],
  [SCENES.finale.from, [150, 160, 230]],
  [TOTAL_SEC, [150, 160, 230]],
];
export const lightColor = (f: number): [number, number, number] => {
  const t = f / FPS;
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [a, ca] = STOPS[i];
    const [b, cb] = STOPS[i + 1];
    if (t >= a && t <= b) {
      const k = b === a ? 0 : (t - a) / (b - a);
      const e = k * k * (3 - 2 * k);
      return [0, 1, 2].map(j => Math.round(ca[j] + (cb[j] - ca[j]) * e)) as [number, number, number];
    }
  }
  return STOPS[STOPS.length - 1][1];
};

// The light orbits the middle of the stage on a slow ellipse.
export const lightPos = (f: number) => {
  const a = f / 95 + 2.2;
  return { x: 960 + Math.cos(a) * 760, y: 520 + Math.sin(a * 1.35) * 360 };
};
export const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
