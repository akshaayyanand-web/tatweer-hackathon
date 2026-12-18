// Mizan: the chat, "My farm", the gel lab and the well map.
import { makeT } from './i18n.js';
import * as store from './store.js';
import { toDsm, fromDsm, wellTrend, saltBand, distanceM, parseLocation, CROP_CHOICES } from './calc.js';
import { makeFormat, parseNum } from './format.js';
import {
  analyse, setupMessages, weeklyMessages, healthMessages, trendMessage, techSummary, workerMessage,
  whyMessage, plantProof
} from './report.js';
import { communityOn, shareReading, fetchWells } from './community.js';
import { BOT_NUMBER } from './config.js';
import { renderGel, planLines, stopGelTimers } from './gel-view.js';

let state = store.load();
let t = makeT(state.lang);

const $ = sel => document.querySelector(sel);
const chatEl = $('#chat');
const composerEl = $('#composer');

// Small helper to build page elements without innerHTML, so names people type
// are always shown as plain text.
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

// ---------- number and text formatting ----------

let f = makeFormat(state.lang, t);
const fmtNum = (n, digits) => f.fmtNum(n, digits);
const fmtL = n => f.fmtL(n);
const pct = x => f.pct(x);
const bucketWord = n => f.bucketWord(n);
const fmtSalt = (dsm, unit) => f.fmtSalt(dsm, unit);
const fmtDist = m => f.fmtDist(m);
const unitLabel = unit => f.unitLabel(unit);
const cropName = crop => f.cropName(crop);
const today = () => new Date().toISOString().slice(0, 10);

// A link that opens WhatsApp with the message already typed; the farmer picks who gets it.
const waLink = (text, number = '') => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
function waButton(label, text, ghost = false) {
  return h('a', { class: `btn${ghost ? ' ghost' : ''}`, href: waLink(text), target: '_blank', rel: 'noopener' }, label);
}

// ---------- chat bubbles ----------

const wait = ms => new Promise(r => setTimeout(r, ms));

function bubble(text, who) {
  const b = h('div', { class: `bubble ${who}` }, text);
  chatEl.append(b);
  chatEl.scrollTop = chatEl.scrollHeight;
  return b;
}

// Mizan "types" for a moment before each message, like a person would.
async function say(text) {
  const dots = h('div', { class: 'bubble bot typing', 'aria-hidden': 'true' }, h('span'), h('span'), h('span'));
  chatEl.append(dots);
  chatEl.scrollTop = chatEl.scrollHeight;
  await wait(Math.min(900, 250 + text.length * 4));
  dots.remove();
  bubble(text, 'bot');
}

const me = text => bubble(text, 'me');

// The stopwatch for the bucket test; stopped whenever the question changes.
let timerTick = null;
const stopTimer = () => { clearInterval(timerTick); timerTick = null; };
const clearComposer = () => { stopTimer(); composerEl.replaceChildren(); };

// Picture guide for the bucket test (a tester asked for pictures).
async function showGuide() {
  const b = h('div', { class: 'bubble bot guide' },
    h('img', { src: 'img/bucket-test.svg', alt: t('guideAlt'), width: '640', height: '380' }),
    t('guideSteps'));
  chatEl.append(b);
  b.scrollIntoView({ block: 'start', behavior: 'smooth' });
  await wait(600);
}

const capitalise = s => s.charAt(0).toUpperCase() + s.slice(1);

function timeGreeting() {
  return new Date().getHours() < 12 ? t('morning') : t('evening');
}

// ---------- the conversation ----------

const numberStep = (key, askKey, extra = {}) => ({
  key, ask: () => t(askKey), input: 'number', set: (d, v) => { d[key] = v; }, ...extra
});

const SALT_STEPS = [
  { key: 'wellSalt', ask: () => t('wellSalt'), input: 'salt', set: (d, v) => { d.unit = v.unit; d.wellDsm = v.dsm; } },
  { key: 'roSalt', ask: () => t('roSalt'), input: 'salt', set: (d, v) => { d.unit = v.unit; d.roDsm = v.dsm; } }
];

const BUCKET_STEPS = [
  numberStep('cleanSec', 'cleanSec', { timer: true }),
  numberStep('brineSec', 'brineSec', { timer: true }),
  numberStep('hours', 'hours')
];

const SETUP = [
  { key: 'name', ask: () => t('hello'), input: 'text', set: (d, v) => { d.name = v.slice(0, 40); } },
  { key: 'farm', ask: d => t('farmName', { name: d.name }), input: 'text', set: (d, v) => { d.farm = v.slice(0, 40); } },
  {
    key: 'crop', ask: () => t('crop'), input: 'choice',
    choices: () => CROP_CHOICES.map(k => [k, capitalise(t(`crop_${k}`))]),
    set: (d, v) => { d.crop = v; }
  },
  numberStep('bucketL', 'bucket', { intro: () => t('roExplain'), hint: () => t('bucketHint') }),
  { ...BUCKET_STEPS[0], guide: true }, // first time: show the picture guide
  ...BUCKET_STEPS.slice(1),
  { ...SALT_STEPS[0], hint: () => t('saltHint') },
  SALT_STEPS[1],
  numberStep('costPerDay', 'cost', { optional: true }),
  { key: 'well', ask: () => t('wellLoc'), input: 'location', optional: true, set: (d, v) => { d.well = v; } },
  { key: 'pit', ask: () => t('pitLoc'), input: 'location', optional: true, when: d => !!d.well, set: (d, v) => { d.pit = v; } },
  {
    key: 'shareMap', ask: () => t('shareMap'), input: 'choice', when: d => !!d.well,
    choices: () => [['yes', t('btnYesShare')], ['no', t('btnNoShare')]],
    set: (d, v) => { d.shareMap = v === 'yes'; }
  }
];

const WEEKLY = [
  ...BUCKET_STEPS,
  ...SALT_STEPS,
  {
    key: 'plants', ask: () => t('plantsQ'), input: 'choice',
    choices: () => [['good', t('plantsBtnGood')], ['crust', t('plantsBtnCrust')], ['stressed', t('plantsBtnStressed')]],
    set: (d, v) => { d.plants = v; }
  }
];

let flow = null; // { steps, i, draft, onDone }

async function runFlow(steps, draft, onDone) {
  flow = { steps, i: 0, draft, onDone };
  await nextStep();
}

async function nextStep() {
  const f = flow;
  while (f.i < f.steps.length && f.steps[f.i].when && !f.steps[f.i].when(f.draft)) f.i++;
  if (f.i >= f.steps.length) {
    clearComposer();
    flow = null;
    await f.onDone(f.draft);
    return;
  }
  const step = f.steps[f.i];
  clearComposer();
  if (step.intro) await say(step.intro(f.draft));
  if (step.guide) await showGuide();
  await say(step.ask(f.draft));
  if (step.hint) await say(step.hint(f.draft));
  if (flow !== f) return; // language changed or restarted while typing
  renderInput(step);
}

async function answer(step, value, shown) {
  if (shown) me(shown);
  if (value !== undefined) step.set(flow.draft, value);
  flow.i++;
  await nextStep();
}

function skipButton(step) {
  return step.optional ? h('button', { class: 'ghost', type: 'button', onclick: () => answer(step, undefined, t('btnSkip')) }, t('btnSkip')) : null;
}

function renderInput(step) {
  clearComposer();
  if (step.input === 'text' || step.input === 'number') {
    const input = h('input', {
      type: 'text', inputmode: step.input === 'number' ? 'decimal' : 'text',
      placeholder: t('typeHere'), 'aria-label': t('typeHere'), autocomplete: 'off'
    });
    const send = () => {
      const raw = input.value.trim();
      if (!raw) return;
      if (step.input === 'number') {
        const n = parseNum(raw);
        if (!Number.isFinite(n)) { bubble(t('errNumber'), 'bot note'); return; }
        answer(step, n, raw);
      } else {
        answer(step, raw, raw);
      }
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    if (step.timer) composerEl.append(timerRow(input));
    composerEl.append(h('div', { class: 'row' }, input, h('button', { type: 'button', onclick: send }, t('btnSend')), skipButton(step)));
    input.focus();
  }

  if (step.input === 'choice') {
    composerEl.append(h('div', { class: 'choices' },
      step.choices(flow.draft).map(([value, label]) =>
        h('button', { type: 'button', onclick: () => answer(step, value, label) }, label))));
  }

  if (step.input === 'salt') {
    let unit = flow.draft.unit || 'ppm';
    const input = h('input', { type: 'text', inputmode: 'decimal', placeholder: t('typeHere'), 'aria-label': t('typeHere'), autocomplete: 'off' });
    const chips = ['ppm', 'uS', 'mS'].map(u => h('button', {
      type: 'button', class: `chip${u === unit ? ' on' : ''}`, 'aria-pressed': String(u === unit),
      onclick: e => {
        unit = u;
        chips.forEach(c => { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); });
        e.currentTarget.classList.add('on');
        e.currentTarget.setAttribute('aria-pressed', 'true');
      }
    }, unitLabel(u)));
    const send = () => {
      const n = parseNum(input.value);
      if (!Number.isFinite(n)) { bubble(t('errNumber'), 'bot note'); return; }
      answer(step, { unit, dsm: toDsm(n, unit) }, `${input.value.trim()} ${unitLabel(unit)}`);
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    composerEl.append(
      h('div', { class: 'chips' }, chips),
      h('div', { class: 'row' }, input, h('button', { type: 'button', onclick: send }, t('btnSend')))
    );
    input.focus();
  }

  if (step.input === 'location') {
    const paste = h('input', { type: 'text', placeholder: t('pastePlaceholder'), 'aria-label': t('pastePlaceholder'), autocomplete: 'off' });
    const usePaste = () => {
      const loc = parseLocation(paste.value);
      if (!loc) { bubble(t('errLocation'), 'bot note'); return; }
      answer(step, loc, `📍 ${fmtNum(loc.lat, 4)}, ${fmtNum(loc.lon, 4)}`);
    };
    const gps = h('button', {
      type: 'button',
      onclick: () => {
        if (!navigator.geolocation) { bubble(t('errGps'), 'bot note'); return; }
        gps.disabled = true;
        navigator.geolocation.getCurrentPosition(
          pos => {
            const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude };
            answer(step, loc, `📍 ${fmtNum(loc.lat, 4)}, ${fmtNum(loc.lon, 4)}`);
          },
          () => { gps.disabled = false; bubble(t('errGps'), 'bot note'); },
          { enableHighAccuracy: true, timeout: 15000 }
        );
      }
    }, t('btnMyLocation'));
    paste.addEventListener('keydown', e => { if (e.key === 'Enter') usePaste(); });
    composerEl.append(
      h('div', { class: 'choices' }, gps),
      h('div', { class: 'row' }, paste, h('button', { type: 'button', onclick: usePaste }, t('btnPaste')), skipButton(step))
    );
  }
}

// Start when the water hits the bucket, stop when it's full: the seconds go in the box.
function timerRow(input) {
  let startAt = null;
  const readout = h('span', { class: 'timer-read', 'aria-live': 'polite' });
  const btn = h('button', {
    type: 'button', class: 'timer',
    onclick: () => {
      if (startAt === null) {
        startAt = performance.now();
        btn.textContent = t('btnTimerStop');
        btn.classList.add('running');
        readout.textContent = '0.0 s';
        timerTick = setInterval(() => { readout.textContent = `${((performance.now() - startAt) / 1000).toFixed(1)} s`; }, 100);
      } else {
        const secs = Math.round((performance.now() - startAt) / 100) / 10;
        stopTimer();
        startAt = null;
        btn.textContent = t('btnTimerStart');
        btn.classList.remove('running');
        readout.textContent = `${secs} s`;
        input.value = String(secs);
        input.focus();
      }
    }
  }, t('btnTimerStart'));
  return h('div', { class: 'row timer-row' }, btn, readout,
    h('button', { type: 'button', class: 'ghost', onclick: showGuide }, t('btnHowTo')));
}

function menuButtons() {
  clearComposer();
  composerEl.append(h('div', { class: 'choices' },
    h('button', { type: 'button', onclick: startWeekly }, t('btnWeekly')),
    h('button', { type: 'button', class: 'ghost', onclick: () => showView('farm') }, t('btnSeeFarm')),
    h('button', { type: 'button', class: 'ghost', onclick: () => showView('gel') }, t('btnGel')),
    waButton(t('btnShareTech'), techSummary(state.profile, state.readings, t, f), true)
  ));
}

const sayAll = async messages => { for (const m of messages) await say(m); };

// ---------- after setup ----------

function readingFromDraft(d) {
  return {
    date: today(), cleanSec: d.cleanSec, brineSec: d.brineSec, hours: d.hours,
    wellDsm: d.wellDsm, roDsm: d.roDsm, ...(d.plants ? { plants: d.plants } : {})
  };
}

async function finishSetup(d) {
  state.profile = {
    name: d.name, farm: d.farm, crop: d.crop, bucketL: d.bucketL, costPerDay: d.costPerDay ?? null,
    unit: d.unit, well: d.well ?? null, pit: d.pit ?? null, shareMap: !!d.shareMap
  };
  state.readings = [readingFromDraft(d)];
  store.save(state);
  if (state.profile.shareMap) shareReading({ well: state.profile.well, wellDsm: d.wellDsm, date: today() });

  await sayAll(setupMessages(state.profile, state.readings, t, f));
  await say(t('comeBack'));
  menuButtons();
}

// ---------- weekly check ----------

async function startWeekly() {
  showView('chat');
  clearComposer();
  me(t('btnWeekly'));
  await say(t('weeklyHello', { name: state.profile.name, bucketL: fmtNum(state.profile.bucketL, 1) }));
  await runFlow(WEEKLY, { unit: state.profile.unit }, finishWeekly);
}

async function finishWeekly(d) {
  const p = state.profile;
  p.unit = d.unit;
  const reading = readingFromDraft(d);
  state.readings.push(reading);
  store.save(state);
  if (p.shareMap) shareReading({ well: p.well, wellDsm: reading.wellDsm, date: reading.date });

  await sayAll(weeklyMessages(p, state.readings, t, f));
  menuButtons();
}

// ---------- start ----------

async function startChat() {
  flow = null;
  chatEl.replaceChildren();
  clearComposer();
  if (state.profile) {
    await say(`${timeGreeting()}! ${t('welcomeBack', { name: state.profile.name })}`);
    menuButtons();
  } else {
    await runFlow(SETUP, {}, finishSetup);
  }
}

// ---------- My farm ----------

function card(title, ...body) {
  return h('section', { class: 'card' }, h('h3', {}, title), ...body);
}

function stat(value, label) {
  return h('div', { class: 'stat' }, h('strong', {}, value), h('span', {}, label));
}

function wellChart(readings, unit) {
  const list = [...readings].sort((a, b) => new Date(a.date) - new Date(b.date));
  const W = 320, H = 140, P = 28;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'chart');
  svg.setAttribute('role', 'img');
  const vals = list.map(r => fromDsm(r.wellDsm, unit));
  svg.setAttribute('aria-label', `${t('farmWellStory')}: ${vals.map(v => fmtNum(v, unit === 'mS' ? 2 : 0)).join(', ')} ${unitLabel(unit)}`);
  const min = Math.min(...vals) * 0.95;
  const max = Math.max(...vals) * 1.05 || 1;
  const times = list.map(r => new Date(r.date).getTime());
  const t0 = Math.min(...times), t1 = Math.max(...times);
  const x = tm => (t1 === t0 ? W / 2 : P + ((tm - t0) / (t1 - t0)) * (W - 2 * P));
  const y = v => H - P - ((v - min) / (max - min || 1)) * (H - 2 * P);
  const ns = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const n = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };
  svg.append(mk('line', { x1: P, y1: H - P, x2: W - P, y2: H - P, class: 'axis' }));
  if (list.length > 1) {
    svg.append(mk('polyline', { points: list.map((r, i) => `${x(times[i])},${y(vals[i])}`).join(' '), class: 'line' }));
  }
  list.forEach((r, i) => {
    svg.append(mk('circle', { cx: x(times[i]), cy: y(vals[i]), r: 4, class: 'dot' }));
  });
  const label = (i, anchor) => {
    const txt = mk('text', { x: x(times[i]), y: y(vals[i]) - 9, 'text-anchor': anchor, class: 'label' });
    txt.textContent = fmtNum(vals[i], unit === 'mS' ? 2 : 0);
    svg.append(txt);
    const d = mk('text', { x: x(times[i]), y: H - 8, 'text-anchor': anchor, class: 'label small' });
    d.textContent = list[i].date.slice(5);
    svg.append(d);
  };
  label(0, list.length > 1 ? 'start' : 'middle');
  if (list.length > 1) label(list.length - 1, 'end');
  return svg;
}

function renderFarm() {
  const view = $('#farm');
  view.replaceChildren();
  const p = state.profile;
  if (!p) {
    view.append(h('p', { class: 'empty' }, t('hello')));
    return;
  }
  const last = state.readings[state.readings.length - 1];
  const { flow, advice, saved } = analyse(p, last);

  view.append(h('header', { class: 'farm-head' },
    h('h2', {}, p.farm),
    h('p', {}, `${p.name} · ${cropName(p.crop)} · ${last.date}`)));

  const cleanPct = Math.round(flow.recovery * 100);
  view.append(card(t('farmEveryDay'),
    h('div', { class: 'stats' },
      stat(`${fmtL(flow.pumpedPerDay)} L`, t('farmPumped')),
      stat(`${fmtL(flow.cleanPerDay)} L`, t('farmClean')),
      stat(`${fmtL(flow.brinePerDay)} L`, t('farmBrine'))),
    h('div', { class: 'bar', role: 'img', 'aria-label': `${cleanPct}% ${t('farmRecovery')}` },
      h('div', { class: 'bar-clean', style: `width:${cleanPct}%` }),
      h('div', { class: 'bar-brine', style: `width:${100 - cleanPct}%` })),
    h('p', { class: 'muted' }, `${cleanPct}% ${t('farmRecovery')}`)));

  const paused = last.plants === 'stressed';
  const why = paused ? null : whyMessage(p, last, t, f);
  view.append(card(t('farmMix'),
    h('p', { class: paused ? 'big alert' : 'big' }, paused ? t('farmMixPaused')
      : advice.status === 'mix' ? t('farmMixValue', { b: bucketWord(advice.bucketsPer10) }) : t('farmMixNone')),
    why ? h('details', { class: 'why' }, h('summary', {}, t('farmWhy')), h('p', {}, why)) : null));

  const proof = plantProof(state.readings);
  if (state.readings.length > 1) {
    view.append(card(t('farmProof'), h('p', {}, proof.total
      ? t('farmProofText', { good: fmtNum(proof.good), total: fmtNum(proof.total) })
      : t('farmProofNone'))));
  }

  if (advice.status === 'mix' && !paused) {
    view.append(card(t('farmSaves'),
      h('div', { class: 'stats' },
        stat(`${fmtL(saved.litresPerDay)} L`, t('perDay')),
        stat(`${fmtL(saved.litresPerYear)} L`, t('perYear')),
        stat(fmtNum(Math.round(saved.tankersPerYear)), t('tankers'))),
      saved.aedPerYear ? h('p', { class: 'muted' }, `≈ AED ${fmtL(saved.aedPerYear)} ${t('perYear')}`) : null));
  }

  const health = healthMessages(p, state.readings, t, f);
  view.append(card(t('farmHealth'), h('p', {}, health.length ? health.join(' ') : t('farmHealthFirst'))));

  const trend = wellTrend(state.readings);
  view.append(card(`${t('farmWellStory')} (${unitLabel(p.unit)})`,
    wellChart(state.readings, p.unit),
    h('p', { class: trend.alert ? 'alert' : 'muted' }, trendMessage(p, state.readings, t, f, 'farmWellStoryEmpty'))));

  view.append(card(t('farmPit'), h('p', {},
    p.well && p.pit ? `${fmtDist(distanceM(p.well, p.pit))} ${t('farmFromWell')}` : t('farmPitNotMarked'))));

  // Mizan Gel: the same plan the gel lab shows, so the farm page tells the whole story.
  const gelDone = state.gel.batches.length + state.gel.swells.length + state.gel.pots.length > 0;
  view.append(card(t('farmGel'),
    ...(gelDone ? planLines({ state, t, f, unit: p.unit }).map(([text, cls]) => h('p', { class: cls || '' }, text))
      : [h('p', {}, t('farmGelNone'))]),
    h('div', { class: 'choices' }, h('button', { type: 'button', class: 'ghost', onclick: () => showView('gel') }, t('btnOpenGel')))));

  const toWorker = workerMessage(p, state.readings, t, f);
  view.append(card(t('farmShare'),
    h('div', { class: 'choices' },
      waButton(t('btnShareTech'), techSummary(p, state.readings, t, f)),
      toWorker ? waButton(t('btnShareWorker'), toWorker, true) : null),
    h('p', { class: 'muted small' }, t('farmShareNote')),
    BOT_NUMBER ? h('p', {}, h('a', { href: waLink('Salam', BOT_NUMBER), target: '_blank', rel: 'noopener' }, t('btnBot'))) : null));

  view.append(h('div', { class: 'choices' },
    h('button', { type: 'button', onclick: startWeekly }, t('btnWeekly')),
    h('button', {
      type: 'button', class: 'ghost',
      onclick: () => { if (confirm(t('confirmReset'))) { state = store.clearFarm(state); showView('chat'); startChat(); } }
    }, t('btnStartOver'))));
  view.append(h('p', { class: 'muted small' }, t('farmNote')));
}

// ---------- Well map (Bir Watch) ----------

let map = null;
let mapLayer = null;

function loadLeaflet() {
  if (window.L) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const css = h('link', { rel: 'stylesheet', href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css' });
    const js = h('script', { src: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js' });
    js.onload = resolve;
    js.onerror = reject;
    document.head.append(css, js);
  });
}

const BAND_COLOURS = { fresh: '#2f7d4a', care: '#c9a227', salty: '#d9772b', 'very-salty': '#b23a2e' };

async function renderMap() {
  const info = $('#map-info');
  info.replaceChildren(...[
    h('h2', {}, t('mapTitle')),
    h('p', {}, t('mapIntro')),
    h('ul', { class: 'legend' },
      [['fresh', 'bandFresh'], ['care', 'bandCare'], ['salty', 'bandSalty'], ['very-salty', 'bandVerySalty']].map(([b, k]) =>
        h('li', {}, h('span', { class: 'swatch', style: `background:${BAND_COLOURS[b]}` }), t(k)))),
    h('p', { class: 'muted small' }, t('bandSource')),
    !communityOn() ? h('p', { class: 'muted' }, t('mapCommunityOff')) : null,
    !state.profile?.well ? h('p', { class: 'muted' }, t('mapNoWell')) : null
  ].filter(Boolean));

  try {
    await loadLeaflet();
  } catch (e) {
    info.append(h('p', { class: 'alert' }, t('mapOffline')));
    return;
  }
  const L = window.L;
  if (!map) {
    map = L.map('map-canvas').setView([23.45, 53.6], 8); // Al Dhafra
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
  }
  if (mapLayer) mapLayer.remove();
  mapLayer = L.layerGroup().addTo(map);

  const unit = state.profile?.unit || 'ppm';
  const dot = (lat, lon, dsm, mine) => L.circleMarker([lat, lon], {
    radius: mine ? 10 : 7, weight: mine ? 3 : 1, color: mine ? '#1d3b2a' : '#ffffff',
    fillColor: BAND_COLOURS[saltBand(dsm)], fillOpacity: 0.9
  });

  for (const w of await fetchWells()) {
    dot(w.lat, w.lon, w.wellDsm, false)
      .bindPopup(`${fmtSalt(w.wellDsm, unit)} ${unitLabel(unit)} · ${String(w.date || '').slice(0, 10)}`)
      .addTo(mapLayer);
  }
  const p = state.profile;
  if (p?.well && state.readings.length) {
    const last = state.readings[state.readings.length - 1];
    const marker = dot(p.well.lat, p.well.lon, last.wellDsm, true).addTo(mapLayer);
    const popup = document.createElement('div');
    popup.textContent = `${t('mapYourWell')}: ${fmtSalt(last.wellDsm, unit)} ${unitLabel(unit)}`;
    marker.bindPopup(popup);
    map.setView([p.well.lat, p.well.lon], 11);
  }
  setTimeout(() => map.invalidateSize(), 50);
}

// ---------- tabs and language ----------

const VIEWS = ['chat', 'farm', 'gel', 'map'];

function gelContext() {
  return { state, t, f, h, save: () => store.save(state), waButton, showView };
}

function showView(name) {
  if (name !== 'gel') stopGelTimers();
  for (const v of VIEWS) {
    $(`#view-${v}`).hidden = v !== name;
    const tab = $(`#tab-${v}`);
    tab.classList.toggle('on', v === name);
    tab.setAttribute('aria-selected', String(v === name));
  }
  if (name === 'farm') renderFarm();
  if (name === 'map') renderMap();
  if (name === 'gel') renderGel($('#gel'), gelContext());
}

function applyLanguage() {
  t = makeT(state.lang);
  f = makeFormat(state.lang, t);
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t(n.dataset.t); });
  $('#lang').textContent = state.lang === 'ar' ? 'English' : 'عربي';
  document.title = `${t('appName')} · ${t('tagline')}`;
}

$('#lang').addEventListener('click', () => {
  state.lang = state.lang === 'ar' ? 'en' : 'ar';
  store.save(state);
  applyLanguage();
  showView('chat');
  startChat();
});

for (const v of VIEWS) $(`#tab-${v}`).addEventListener('click', () => showView(v));

applyLanguage();
showView('chat');
startChat();
