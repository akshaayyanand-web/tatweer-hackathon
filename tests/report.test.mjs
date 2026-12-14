// Tests for what Mizan tells the farmer. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeT } from '../app/js/i18n.js';
import { makeFormat } from '../app/js/format.js';
import { weeklyMessages, whyMessage, plantProof, techSummary, workerMessage } from '../app/js/report.js';

const t = makeT('en');
const f = makeFormat('en', t);
const p = { name: 'Saeed', farm: 'Al Nakheel', crop: 'dates', bucketL: 10, costPerDay: 60, unit: 'ppm' };
const first = { date: '2026-11-22', cleanSec: 30, brineSec: 60, hours: 8, wellDsm: 12, roDsm: 0.6 };
const week = plants => ({ date: '2026-11-29', cleanSec: 30, brineSec: 60, hours: 8, wellDsm: 12, roDsm: 0.6, plants });

test('why message shows the FAO limit, the safety target and the mix', () => {
  const why = whyMessage(p, first, t, f);
  assert.ok(why.includes('up to 1,350 ppm'));   // 2.7 dS/m
  assert.ok(why.includes('at 1,148 ppm'));       // 85% of that
  assert.ok(why.includes('1.5 buckets'));
  assert.ok(why.includes('around 1,043 ppm'));
});

test('white crust on the soil: warn, and still give the mix', () => {
  const msgs = weeklyMessages(p, [first, week('crust')], t, f);
  assert.ok(msgs.some(m => m.startsWith('White crust on the soil means salt is building up')));
  assert.ok(msgs.some(m => m.includes('add 1.5 buckets of well water')));
});

test('stressed plants: no mix this week, worker message withheld', () => {
  const readings = [first, week('stressed')];
  const msgs = weeklyMessages(p, readings, t, f);
  assert.ok(msgs.some(m => m.includes('go back to RO water only')));
  assert.ok(!msgs.some(m => m.includes('buckets of well water')));
  assert.equal(workerMessage(p, readings, t, f), null);
  assert.ok(techSummary(p, readings, t, f).includes('Plants and soil this week: Plants look stressed'));
});

test('proof counts only weekly checks that answered the plant question', () => {
  assert.deepEqual(plantProof([first]), { total: 0, good: 0 });
  assert.deepEqual(plantProof([first, week('good'), week('crust'), week('good')]), { total: 3, good: 2 });
});
