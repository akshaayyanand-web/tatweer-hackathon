// What Mizan tells the farmer, as a list of plain messages.
// The web app shows them as chat bubbles; the WhatsApp bot sends them as messages.
import { flows, mixAdvice, savings, roHealth, wellTrend, distanceM, CROPS } from './calc.js';

export function analyse(profile, reading) {
  const flow = flows({ bucketL: profile.bucketL, cleanSec: reading.cleanSec, brineSec: reading.brineSec, hours: reading.hours });
  const advice = mixAdvice({ wellDsm: reading.wellDsm, roDsm: reading.roDsm, crop: profile.crop });
  const saved = savings({ flow, share: advice.status === 'mix' ? advice.share : 0, hours: reading.hours, costPerDay: profile.costPerDay });
  return { flow, advice, saved };
}

const vars = (p, r, f) => ({
  cropName: f.cropName(p.crop), unit: f.unitLabel(p.unit), well: f.fmtSalt(r.wellDsm, p.unit), ro: f.fmtSalt(r.roDsm, p.unit)
});

export function adviceMessages(p, r, t, f) {
  const { advice, saved } = analyse(p, r);
  const v = vars(p, r, f);
  if (advice.status === 'mix') {
    return [
      t('mix', { ...v, b: f.bucketWord(advice.bucketsPer10), mix: f.fmtSalt(advice.mixDsm, p.unit) }),
      t('mixSave', { day: f.fmtL(saved.litresPerDay), year: f.fmtL(saved.litresPerYear), tankers: f.fmtNum(Math.round(saved.tankersPerYear)) }),
      saved.aedPerYear ? t('mixSaveCost', { mins: f.fmtNum(Math.round(saved.hoursPerDay * 60)), aedYear: f.fmtL(saved.aedPerYear) }) : null,
      t('safety', v)
    ].filter(Boolean);
  }
  if (advice.status === 'well-ok') return [t('wellOk', v)];
  if (advice.status === 'ro-too-salty') return [t('roTooSalty', v)];
  return [t('noRoom', v)];
}

export function flowMessage(p, r, t, f) {
  const { flow } = analyse(p, r);
  return t('resultsFlow', {
    pumped: f.fmtL(flow.pumpedPerDay), clean: f.fmtL(flow.cleanPerDay),
    brine: f.fmtL(flow.brinePerDay), brinePct: f.pct(1 - flow.recovery)
  });
}

// Right after the first setup.
export function setupMessages(p, readings, t, f) {
  const r = readings[0];
  return [
    t('resultsIntro', { name: p.name }),
    flowMessage(p, r, t, f),
    ...adviceMessages(p, r, t, f),
    p.well && p.pit ? t('pitDist', { dist: f.fmtDist(distanceM(p.well, p.pit)) }) : null
  ].filter(Boolean);
}

// RO health compared with the first check. Empty list when there is only one reading.
export function healthMessages(p, readings, t, f) {
  if (readings.length < 2) return [];
  const first = readings[0];
  const last = readings[readings.length - 1];
  const f0 = analyse(p, first).flow;
  const f1 = analyse(p, last).flow;
  const health = roHealth({ recovery: f0.recovery, roDsm: first.roDsm }, { recovery: f1.recovery, roDsm: last.roDsm });
  if (!health.flags.length) return [t('healthOk')];
  return health.flags.map(fl => fl === 'recovery-drop'
    ? t('recoveryDrop', { now: f.pct(f1.recovery), first: f.pct(f0.recovery) })
    : t('roSaltRise', { first: f.fmtSalt(first.roDsm, p.unit), now: f.fmtSalt(last.roDsm, p.unit), unit: f.unitLabel(p.unit) }));
}

export function trendMessage(p, readings, t, f, emptyKey = 'trendNeedMore') {
  const trend = wellTrend(readings);
  if (!trend.enough || trend.days < 7) return t(emptyKey);
  const v = { name: p.name, pct: f.pct(trend.change), days: f.fmtNum(Math.round(trend.days)) };
  return trend.alert ? t('trendAlert', v) : t('trendOk', v);
}

// What the farmer said about the plants this week: 'good', 'crust' or 'stressed'.
const PLANT_MSG = { good: 'plantsGood', crust: 'plantsCrust', stressed: 'plantsStressed' };
const PLANT_LABEL = { good: 'plantsBtnGood', crust: 'plantsBtnCrust', stressed: 'plantsBtnStressed' };

// After a weekly reading. If the plants look stressed, there is no mix advice this week.
export function weeklyMessages(p, readings, t, f) {
  const last = readings[readings.length - 1];
  return [
    t('weeklyThanks', { name: p.name }),
    ...healthMessages(p, readings, t, f),
    trendMessage(p, readings, t, f),
    PLANT_MSG[last.plants] ? t(PLANT_MSG[last.plants]) : null,
    ...(last.plants === 'stressed' ? [] : adviceMessages(p, last, t, f))
  ].filter(Boolean);
}

const capitalise = s => s.charAt(0).toUpperCase() + s.slice(1);

// The working behind the mix, so the farmer (or their adviser) can check it.
export function whyMessage(p, r, t, f) {
  const { advice } = analyse(p, r);
  if (advice.status !== 'mix') return null;
  return t('farmWhyText', {
    cropName: capitalise(f.cropName(p.crop)), unit: f.unitLabel(p.unit),
    limit: f.fmtSalt(CROPS[p.crop].ecw, p.unit), target: f.fmtSalt(advice.target, p.unit),
    well: f.fmtSalt(r.wellDsm, p.unit), ro: f.fmtSalt(r.roDsm, p.unit),
    b: f.bucketWord(advice.bucketsPer10), mix: f.fmtSalt(advice.mixDsm, p.unit)
  });
}

// How many weekly checks said the plants and soil were fine.
export function plantProof(readings) {
  const checked = readings.filter(r => PLANT_MSG[r.plants]);
  return { total: checked.length, good: checked.filter(r => r.plants === 'good').length };
}

function trendLine(readings, t, f) {
  const trend = wellTrend(readings);
  if (!trend.enough || trend.days < 7) return null;
  const v = { pct: f.pct(trend.change), days: f.fmtNum(Math.round(trend.days)) };
  return `• ${t(trend.alert ? 'sumTrendAlert' : 'sumTrendOk', v)}`;
}

// A short summary the owner can send to their RO technician (or see in the bot).
export function techSummary(p, readings, t, f) {
  const first = readings[0];
  const last = readings[readings.length - 1];
  const { flow, advice } = analyse(p, last);
  const lines = [
    t('sumHead', { farm: p.farm, date: last.date }),
    t('sumFlow', {
      pumped: f.fmtL(flow.pumpedPerDay), clean: f.fmtL(flow.cleanPerDay),
      cleanPct: f.pct(flow.recovery), brine: f.fmtL(flow.brinePerDay)
    }),
    t('sumSalt', {
      well: f.fmtSalt(last.wellDsm, p.unit), ro: f.fmtSalt(last.roDsm, p.unit), unit: f.unitLabel(p.unit)
    }),
    readings.length > 1 ? t('sumFirst', {
      date: first.date, cleanPct: f.pct(analyse(p, first).flow.recovery),
      well: f.fmtSalt(first.wellDsm, p.unit), ro: f.fmtSalt(first.roDsm, p.unit), unit: f.unitLabel(p.unit)
    }) : null,
    last.plants === 'stressed' ? t('farmMixPaused')
      : advice.status === 'mix' ? t('sumMix', { b: f.bucketWord(advice.bucketsPer10) }) : t('farmMixNone'),
    PLANT_LABEL[last.plants] ? t('sumPlants', { state: t(PLANT_LABEL[last.plants]) }) : null,
    ...healthMessages(p, readings, t, f).map(m => `• ${m}`),
    trendLine(readings, t, f),
    '',
    t('sumFoot')
  ];
  return lines.filter(l => l !== null).join('\n');
}

// A plain instruction the owner can send to the farm worker who runs the RO.
export function workerMessage(p, readings, t, f) {
  const last = readings[readings.length - 1];
  const { advice } = analyse(p, last);
  if (advice.status !== 'mix' || last.plants === 'stressed') return null;
  return t('workerMix', { cropName: f.cropName(p.crop), b: f.bucketWord(advice.bucketsPer10) });
}
