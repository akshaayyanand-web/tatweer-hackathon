// Tests for the gel lab maths. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { recipe, nextRecipe, suggestedRecipe, uptake, saltEffect, gelMix, potTest, gelSummary } from '../app/js/gel.js';
import { makeT } from '../app/js/i18n.js';
import { makeFormat } from '../app/js/format.js';

const close = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);

test('recipe scales the base batch: 100 ml = 1 g palm, 2 g alginate, 5 g calcium in 500 ml', () => {
  assert.deepEqual(recipe(100), { mixMl: 100, alginatePct: 2, bathPct: 1, bathMl: 500, palmG: 1, alginateG: 2, calciumG: 5 });
  const big = recipe(1000, { alginatePct: 3, bathPct: 2 });
  assert.equal(big.alginateG, 30);
  assert.equal(big.calciumG, 100); // 2% of 5 litres
  assert.throws(() => recipe(0));
});

test('a runny batch first gets a stronger bath, then more alginate; a good batch keeps its recipe', () => {
  assert.deepEqual(nextRecipe({ alginatePct: 2, bathPct: 1, outcome: 'liquid' }), { alginatePct: 2, bathPct: 2, tip: 'liquid' });
  assert.deepEqual(nextRecipe({ alginatePct: 2, bathPct: 2, outcome: 'liquid' }), { alginatePct: 2.5, bathPct: 2, tip: 'liquid' });
  assert.deepEqual(nextRecipe({ alginatePct: 3, bathPct: 2, outcome: 'liquid' }), { alginatePct: 3, bathPct: 2, tip: 'liquid' });
  assert.deepEqual(nextRecipe({ alginatePct: 2, bathPct: 1, outcome: 'beads' }), { alginatePct: 2, bathPct: 1, tip: 'beads' });
  assert.deepEqual(suggestedRecipe([]), { alginatePct: 2, bathPct: 1 });
  assert.deepEqual(suggestedRecipe([{ alginatePct: 2, bathPct: 1, outcome: 'soft' }]), { alginatePct: 2.5, bathPct: 2 });
});

test('uptake is water gained per gram of gel', () => {
  assert.equal(uptake({ beforeG: 20, afterG: 30 }), 0.5);
  assert.equal(uptake({ beforeG: 20, afterG: 18 }), -0.1); // beads that shrank in salty water
  assert.throws(() => uptake({ beforeG: 0, afterG: 5 }));
});

test('salt effect needs two waters that really differ', () => {
  assert.equal(saltEffect([]).status, 'need-more');
  assert.equal(saltEffect([{ dsm: 0.6, beforeG: 20, afterG: 30 }]).status, 'need-more');
  assert.equal(saltEffect([{ dsm: 0.6, beforeG: 20, afterG: 30 }, { dsm: 0.7, beforeG: 20, afterG: 29 }]).status, 'need-spread');
});

const RO = { dsm: 0.6, beforeG: 20, afterG: 30 };   // 300 ppm: +50%
const WELL = { dsm: 12, beforeG: 20, afterG: 23 };  // 6,000 ppm: +15%

test('salt effect: compares cleanest and saltiest water, and only finds a limit inside the tested range', () => {
  const e = saltEffect([RO, WELL]);
  assert.equal(e.status, 'limit');
  close(e.drop, 0.7);       // took up 70% less in well water
  close(e.limit, 5.49);     // drops to 70% of the RO result at about 2,740 ppm
  assert.equal(e.rough, true); // only two waters: a straight-line guess
  assert.equal(saltEffect([RO, { dsm: 2, beforeG: 20, afterG: 25 }, WELL]).rough, false);
  const gentle = saltEffect([RO, { dsm: 2, beforeG: 20, afterG: 29 }]);
  assert.equal(gentle.status, 'salt-ok'); // still above 70% at the saltiest water tested
  close(gentle.upTo, 2);
});

test('gel-aware mix: same as the crop mix unless the gel gives up first', () => {
  const farm = { wellDsm: 12, roDsm: 0.6, crop: 'dates' };
  const loose = gelMix(farm, saltEffect([RO, WELL]));
  assert.equal(loose.gelLimited, false);
  assert.equal(loose.bucketsPer10, 1.5);

  const fragile = saltEffect([RO, { dsm: 2, beforeG: 20, afterG: 25 }]); // +25% at 1,000 ppm
  close(fragile.limit, 1.44);
  const tight = gelMix(farm, fragile);
  assert.equal(tight.gelLimited, true);
  assert.equal(tight.bucketsPer10, 0.5);
  assert.equal(tight.forCrop.bucketsPer10, 1.5);
  assert.equal(gelMix(farm, { status: 'need-more' }).bucketsPer10, 1.5);
});

test('pot test: water held by each cup and how much slower the gel cup dried', () => {
  const r = potTest({ pouredMl: 100, drainedSandMl: 60, drainedGelMl: 40, lostSandG: 20, lostGelG: 15 });
  assert.equal(r.heldSand, 40);
  assert.equal(r.heldGel, 60);
  assert.equal(r.extraMl, 20);
  close(r.extraPct, 0.5);
  close(r.slowerDrying, 0.25);
  assert.equal(potTest({ pouredMl: 100, drainedSandMl: 60, drainedGelMl: 60 }).slowerDrying, null);
  assert.throws(() => potTest({ pouredMl: 100, drainedSandMl: 120, drainedGelMl: 40 }));
});

test('WhatsApp summary lists batches, salt tests and the pot test', () => {
  const t = makeT('en');
  const f = makeFormat('en', t);
  const gel = {
    batches: [{ alginatePct: 2, bathPct: 1, outcome: 'liquid' }, { alginatePct: 2, bathPct: 2, outcome: 'beads' }],
    swells: [{ ...RO, label: 'RO water' }, { ...WELL, label: 'Well water' }],
    pots: [{ pouredMl: 100, drainedSandMl: 60, drainedGelMl: 40 }]
  };
  const s = gelSummary(gel, t, f);
  assert.ok(s.includes('2 made, 1 came out as beads'));
  assert.ok(s.includes('Well water (6,000 ppm): +15%'));
  assert.ok(s.includes('70% less'));
  assert.ok(s.includes('held 60 ml of 100 ml, sand alone held 40 ml'));
  assert.ok(gelSummary({ batches: [], swells: [], pots: [] }, t, f).includes('No results yet'));
});
