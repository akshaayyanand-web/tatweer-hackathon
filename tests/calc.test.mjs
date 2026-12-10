// Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toDsm, fromDsm, flows, mixAdvice, savings, roHealth, wellTrend,
  saltBand, distanceM, roughLocation, parseLocation, SAFETY, CROPS
} from '../app/js/calc.js';

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);

test('salt units convert both ways', () => {
  close(toDsm(1000, 'ppm'), 2);
  close(toDsm(2500, 'uS'), 2.5);
  close(toDsm(3.1, 'mS'), 3.1);
  close(fromDsm(2, 'ppm'), 1000);
  assert.ok(Number.isNaN(toDsm(-5, 'ppm')));
  assert.ok(Number.isNaN(toDsm(100, 'banana')));
});

test('bucket test gives flows and recovery', () => {
  // 10 L bucket: clean pipe fills in 30 s, brine pipe in 60 s, unit runs 8 h a day
  const f = flows({ bucketL: 10, cleanSec: 30, brineSec: 60, hours: 8 });
  close(f.cleanLpm, 20);
  close(f.brineLpm, 10);
  close(f.recovery, 2 / 3);
  close(f.cleanPerDay, 9600);
  close(f.brinePerDay, 4800);
  close(f.pumpedPerDay, 14400);
  assert.throws(() => flows({ bucketL: 10, cleanSec: 0, brineSec: 60, hours: 8 }));
});

test('mix advice stays under the safe limit for date palms', () => {
  const a = mixAdvice({ wellDsm: 12, roDsm: 0.6, crop: 'dates' });
  assert.equal(a.status, 'mix');
  assert.equal(a.bucketsPer10, 1.5);
  close(a.share, 1.5 / 11.5);
  assert.ok(a.mixDsm <= CROPS.dates.ecw * SAFETY);
});

test('mix advice handles the edge cases', () => {
  assert.equal(mixAdvice({ wellDsm: 2, roDsm: 0.5, crop: 'dates' }).status, 'well-ok');
  assert.equal(mixAdvice({ wellDsm: 12, roDsm: 2.5, crop: 'dates' }).status, 'ro-too-salty');
  assert.equal(mixAdvice({ wellDsm: 40, roDsm: 1.0, crop: 'alfalfa' }).status, 'no-room');
  assert.throws(() => mixAdvice({ wellDsm: 5, roDsm: 0.5, crop: 'roses' }));
});

test('savings: same water for the farm, less pumped from the well', () => {
  const flow = flows({ bucketL: 10, cleanSec: 30, brineSec: 60, hours: 8 });
  const share = 1.5 / 11.5;
  const s = savings({ flow, share, hours: 8, costPerDay: 50 });
  // old pumping: W / r. New: W(1 - s) / r + W s. Difference: W s (1/r - 1)
  const W = 9600;
  const oldPumped = W / flow.recovery;
  const newPumped = (W * (1 - share)) / flow.recovery + W * share;
  close(s.litresPerDay, oldPumped - newPumped, 1e-6);
  close(s.aedPerDay, 50 * share);
  close(s.hoursPerDay, 8 * share);
  assert.equal(savings({ flow, share: 0, hours: 8 }).litresPerDay, 0);
  assert.equal(savings({ flow, share, hours: 8 }).aedPerDay, null);
});

test('RO health flags a worse unit', () => {
  const ok = roHealth({ recovery: 0.7, roDsm: 0.5 }, { recovery: 0.68, roDsm: 0.55 });
  assert.deepEqual(ok.flags, []);
  const bad = roHealth({ recovery: 0.7, roDsm: 0.5 }, { recovery: 0.6, roDsm: 0.7 });
  assert.deepEqual(bad.flags, ['recovery-drop', 'ro-salt-rise']);
});

test('Bir Watch spots a well getting saltier', () => {
  assert.equal(wellTrend([{ date: '2026-12-01', wellDsm: 10 }]).enough, false);
  const t = wellTrend([
    { date: '2026-12-15', wellDsm: 11.5 },
    { date: '2026-12-01', wellDsm: 10 }
  ]);
  assert.equal(t.enough, true);
  close(t.change, 0.15);
  close(t.days, 14);
  assert.equal(t.alert, true);
  const steady = wellTrend([
    { date: '2026-12-01', wellDsm: 10 },
    { date: '2026-12-20', wellDsm: 10.3 }
  ]);
  assert.equal(steady.alert, false);
});

test('salt bands follow FAO-29 cut-offs', () => {
  assert.equal(saltBand(0.5), 'fresh');
  assert.equal(saltBand(2), 'care');
  assert.equal(saltBand(5), 'salty');
  assert.equal(saltBand(12), 'very-salty');
});

test('distance and rough location', () => {
  // about 1.11 km for 0.01 degrees of latitude
  close(distanceM({ lat: 23.1, lon: 53.7 }, { lat: 23.11, lon: 53.7 }), 1112, 5);
  assert.deepEqual(roughLocation({ lat: 23.12345, lon: 53.76789 }), { lat: 23.12, lon: 53.77 });
});

test('reads coordinates and Google Maps links', () => {
  assert.deepEqual(parseLocation('23.1234, 53.7765'), { lat: 23.1234, lon: 53.7765 });
  assert.deepEqual(parseLocation('https://www.google.com/maps/@23.12,53.77,15z'), { lat: 23.12, lon: 53.77 });
  assert.deepEqual(parseLocation('https://maps.google.com/?q=23.2,53.6'), { lat: 23.2, lon: 53.6 });
  assert.equal(parseLocation('my farm'), null);
});
