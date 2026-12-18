// Mizan Gel: the maths behind the gel lab. Plain functions, no screen code, so they can be tested.
//
// The gel is beads made from dried date palm leaf powder held in calcium alginate.
// Salt is its weak spot: salty water makes any hydrogel take up less water, and the sodium
// in it slowly swaps out the calcium that holds alginate beads together. So the app
// (1) helps people make good beads, (2) measures how much THEIR water's salt hurts the gel,
// and (3) uses the farm's RO water and the mix advice to keep salt away from it.
import { mixAdvice } from './calc.js';

// Base recipe for every 100 ml of water: 1 g palm powder, 2 g sodium alginate.
// The setting bath is 5 times the mix volume, with 1% calcium chloride (5 g in 500 ml).
export const PALM_PCT = 1;
export const BATH_TIMES = 5;
export const ALGINATE_STEPS = [1.5, 2, 2.5, 3];
export const BATH_STEPS = [1, 2];
export const BATCH_SIZES = [100, 500, 1000];
export const OUTCOMES = ['beads', 'liquid', 'lump', 'soft'];

export function recipe(mixMl, { alginatePct = 2, bathPct = 1 } = {}) {
  if (!(mixMl > 0)) throw new Error('Batch size must be above zero');
  const bathMl = mixMl * BATH_TIMES;
  return {
    mixMl, alginatePct, bathPct, bathMl,
    palmG: (mixMl * PALM_PCT) / 100,
    alginateG: (mixMl * alginatePct) / 100,
    calciumG: (bathMl * bathPct) / 100
  };
}

const stepUp = (steps, v) => steps.find(s => s > v) ?? steps[steps.length - 1];

// What to try next time, from how a batch came out. `tip` picks the advice text.
export function nextRecipe({ alginatePct, bathPct, outcome }) {
  switch (outcome) {
    case 'beads':
      return { alginatePct, bathPct, tip: 'beads' };
    case 'liquid': // no beads at all, what both testers got in round 1
      return bathPct < 2
        ? { alginatePct, bathPct: 2, tip: 'liquid' }
        : { alginatePct: stepUp(ALGINATE_STEPS, alginatePct), bathPct, tip: 'liquid' };
    case 'lump': // one big blob: poured or dripped too fast, the recipe is fine
      return { alginatePct, bathPct, tip: 'lump' };
    case 'soft': // beads formed but squash or fall apart
      return { alginatePct: stepUp(ALGINATE_STEPS, alginatePct), bathPct: 2, tip: 'soft' };
    default:
      throw new Error('Unknown outcome');
  }
}

// The recipe to show: the suggestion after the last batch, or the base recipe.
export function suggestedRecipe(batches = []) {
  const last = batches[batches.length - 1];
  if (!last) return { alginatePct: 2, bathPct: 1 };
  const { alginatePct, bathPct } = nextRecipe(last);
  return { alginatePct, bathPct };
}

// Salt test: weigh gel, soak it for an hour in one kind of water, weigh again.
// Uptake = grams of water taken up per gram of gel (0.5 = it got 50% heavier).
export function uptake({ beforeG, afterG }) {
  if (!(beforeG > 0) || !(afterG >= 0)) throw new Error('Weights must be above zero');
  return (afterG - beforeG) / beforeG;
}

// We call the gel "still working" in a water if it takes up at least this share of what it
// takes up in the cleanest water tested. A rule of thumb we chose, not a standard.
export const KEEP = 0.7;

// How salt changes uptake, from the farmer's own salt tests (each { dsm, beforeG, afterG }).
// A straight line through the results; we never guess beyond the saltiest water tested.
export function saltEffect(tests = []) {
  const pts = tests.map(s => ({ x: s.dsm, y: uptake(s) }));
  if (pts.length < 2) return { status: 'need-more' };
  const xs = pts.map(p => p.x);
  const xmin = Math.min(...xs), xmax = Math.max(...xs);
  if (xmax - xmin < 0.4) return { status: 'need-spread' }; // need waters about 200 ppm apart or more

  const low = pts.reduce((a, p) => (p.x < a.x ? p : a));
  const high = pts.reduce((a, p) => (p.x > a.x ? p : a));
  const drop = low.y > 0 ? 1 - high.y / low.y : null; // simple compare: cleanest vs saltiest

  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  const b = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  const a = my - b * mx;
  const ref = a + b * xmin;
  const base = { low, high, drop };
  if (ref <= 0) return { status: 'no-uptake', ...base };
  if (b >= 0) return { status: 'salt-ok', upTo: xmax, ...base };
  const limit = (KEEP * ref - a) / b;
  if (limit >= xmax) return { status: 'salt-ok', upTo: xmax, ...base };
  // With only two salt levels the line is a rough guess (real gels often drop fastest at low salt).
  const rough = new Set(xs.map(x => x.toFixed(2))).size < 3;
  return { status: 'limit', limit: Math.max(limit, xmin), rough, ...base };
}

// Gel-aware mix: the crop's safe mix, made smaller if the farmer's own salt test shows the
// gel stops working before the crop's limit. Never makes the mix bigger.
export function gelMix({ wellDsm, roDsm, crop }, effect) {
  const forCrop = mixAdvice({ wellDsm, roDsm, crop });
  if (!effect || effect.status !== 'limit' || effect.limit >= forCrop.target) {
    return { ...forCrop, gelLimited: false, forCrop };
  }
  return { ...mixAdvice({ wellDsm, roDsm, crop, target: effect.limit }), gelLimited: true, forCrop };
}

// Pot test: two cups of the same dry sand, one with gel mixed in. Pour the same water into
// each and catch what drains out. Optional: weight each cup lost by the next day.
export function potTest({ pouredMl, drainedSandMl, drainedGelMl, lostSandG = null, lostGelG = null }) {
  if (!(pouredMl > 0)) throw new Error('Water poured must be above zero');
  if (![drainedSandMl, drainedGelMl].every(v => v >= 0 && v <= pouredMl)) {
    throw new Error('Drained water must be between zero and what was poured');
  }
  const heldSand = pouredMl - drainedSandMl;
  const heldGel = pouredMl - drainedGelMl;
  const extraMl = heldGel - heldSand;
  const overnight = lostSandG > 0 && lostGelG >= 0 ? 1 - lostGelG / lostSandG : null;
  return {
    heldSand, heldGel, extraMl,
    extraPct: heldSand > 0 ? extraMl / heldSand : null,
    slowerDrying: overnight // 0.2 = the gel cup lost 20% less water overnight
  };
}

// "+50%" or "-10%": uptake can go below zero when salty water shrinks the beads.
export const signedPct = (x, f) => `${x < 0 ? '-' : '+'}${f.pct(Math.abs(x))}`;

// Plain-text summary to send on WhatsApp (to a tester, a teacher or the team).
export function gelSummary(gel, t, f, unit = 'ppm') {
  const lines = [t('gelSumTitle')];
  const lastBatch = gel.batches[gel.batches.length - 1];
  if (lastBatch) {
    lines.push(t('gelSumBatch', {
      n: f.fmtNum(gel.batches.length),
      beads: f.fmtNum(gel.batches.filter(b => b.outcome === 'beads').length),
      last: t(`gelOut_${lastBatch.outcome}`),
      alg: f.fmtNum(lastBatch.alginatePct, 1), bath: f.fmtNum(lastBatch.bathPct, 1)
    }));
  }
  for (const s of gel.swells) {
    const water = s.label || t(`gelWater_${s.water}`);
    lines.push(t('gelSumSwell', { water, salt: f.fmtSalt(s.dsm, unit), unit: f.unitLabel(unit), up: signedPct(uptake(s), f) }));
  }
  const effect = saltEffect(gel.swells);
  if (effect.drop !== null && effect.drop !== undefined && effect.drop > 0) {
    lines.push(t('gelSumDrop', { drop: f.pct(effect.drop) }));
  }
  const pot = gel.pots[gel.pots.length - 1];
  if (pot) {
    const r = potTest(pot);
    lines.push(t('gelSumPot', { gel: f.fmtNum(r.heldGel), sand: f.fmtNum(r.heldSand), poured: f.fmtNum(pot.pouredMl) }));
  }
  if (lines.length === 1) lines.push(t('gelSumEmpty'));
  return lines.join('\n');
}
