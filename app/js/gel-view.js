// The "Gel lab" tab: make a batch, test it against your own water, and get a gel + water plan.
import {
  recipe, nextRecipe, suggestedRecipe, uptake, saltEffect, gelMix, potTest, gelSummary, signedPct,
  ALGINATE_STEPS, BATH_STEPS, BATCH_SIZES, OUTCOMES
} from './gel.js';
import { toDsm, mixAdvice } from './calc.js';
import { parseNum } from './format.js';

// Choices that stay picked while you move around the page.
const ui = { size: 100, recipe: null, water: 'ro', unit: null, tip: null };
const timers = new Set();
const stopTimers = () => { timers.forEach(clearInterval); timers.clear(); };

// Drained water can be 0, which parseNum refuses.
const num = s => (/^\s*[0٠]+([.,٫]0*)?\s*$/.test(String(s)) ? 0 : parseNum(s));

export function renderGel(view, ctx) {
  const { state, t, f, h, save, waButton, showView } = ctx;
  stopTimers();
  view.replaceChildren();
  const gel = state.gel;
  const p = state.profile;
  const last = p ? state.readings[state.readings.length - 1] : null;
  const unit = ui.unit || p?.unit || 'ppm';
  const today = () => new Date().toISOString().slice(0, 10);
  const rerender = () => renderGel(view, ctx);
  const card = (title, ...body) => h('section', { class: 'card' }, h('h3', {}, title), ...body);
  const note = (text, cls = 'muted small') => h('p', { class: cls }, text);
  const field = (label, attrs = {}) => {
    const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', ...attrs });
    return { input, el: h('label', { class: 'field' }, h('span', {}, label), input) };
  };
  const chipRow = (options, current, onPick) => h('div', { class: 'chips wrap' },
    options.map(([value, label]) => h('button', {
      type: 'button', class: `chip${value === current ? ' on' : ''}`, 'aria-pressed': String(value === current),
      onclick: () => { onPick(value); rerender(); }
    }, label)));

  // A countdown for setting the beads (20 min) and the drainage test (5 min).
  const countdown = min => {
    let end = null;
    const read = h('span', { class: 'timer-read', 'aria-live': 'polite' });
    let tick = null;
    const stop = () => {
      clearInterval(tick); timers.delete(tick); end = null;
      btn.textContent = t('btnCountdown', { min });
      btn.classList.remove('running');
    };
    const btn = h('button', {
      type: 'button', class: 'timer',
      onclick: () => {
        if (end) { stop(); read.textContent = ''; return; }
        end = Date.now() + min * 60000;
        btn.textContent = t('btnCountdownStop');
        btn.classList.add('running');
        const step = () => {
          const left = Math.max(0, end - Date.now());
          const s = Math.ceil(left / 1000);
          read.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
          if (!left) { stop(); read.textContent = t('gelTimeUp'); navigator.vibrate?.([300, 150, 300]); }
        };
        step();
        tick = setInterval(step, 500);
        timers.add(tick);
      }
    }, t('btnCountdown', { min }));
    return h('div', { class: 'row timer-row' }, btn, read);
  };

  view.append(h('header', { class: 'farm-head' }, h('h2', {}, t('gelTitle')), h('p', {}, t('gelIntro'))));
  view.append(note(t('gelPrototype'), 'small alert'));

  // ---------- 1. Make a batch ----------
  if (!ui.recipe) ui.recipe = suggestedRecipe(gel.batches);
  const r = recipe(ui.size, ui.recipe);
  const lastBatch = gel.batches[gel.batches.length - 1];
  const tip = ui.tip;
  view.append(card(t('gelMakeTitle'),
    h('p', { class: 'label' }, t('gelSize')),
    chipRow(BATCH_SIZES.map(ml => [ml, ml >= 1000 ? `${f.fmtNum(ml / 1000)} L` : `${f.fmtNum(ml)} ml`]), ui.size, v => { ui.size = v; }),
    h('p', { class: 'label' }, t('gelAlginate')),
    chipRow(ALGINATE_STEPS.map(v => [v, `${f.fmtNum(v, 1)}%`]), ui.recipe.alginatePct, v => { ui.recipe = { ...ui.recipe, alginatePct: v }; }),
    h('p', { class: 'label' }, t('gelBath')),
    chipRow(BATH_STEPS.map(v => [v, `${f.fmtNum(v, 1)}%`]), ui.recipe.bathPct, v => { ui.recipe = { ...ui.recipe, bathPct: v }; }),
    lastBatch ? note(t('gelSuggested')) : null,
    h('p', { class: 'label' }, t('gelNeed')),
    h('ul', { class: 'list' },
      h('li', {}, t('gelIngPalm', { g: f.fmtNum(r.palmG, 1) })),
      h('li', {}, t('gelIngAlg', { g: f.fmtNum(r.alginateG, 1) })),
      h('li', {}, t('gelIngWater', { ml: f.fmtNum(r.mixMl) })),
      h('li', {}, t('gelIngCa', { g: f.fmtNum(r.calciumG, 1), ml: f.fmtNum(r.bathMl) }))),
    h('p', { class: 'steps' }, t('gelSteps')),
    note(t('gelSafety')),
    countdown(20),
    h('p', { class: 'label' }, t('gelHowCame')),
    h('div', { class: 'choices' }, OUTCOMES.map(outcome => h('button', {
      type: 'button', class: outcome === 'beads' ? '' : 'ghost',
      onclick: () => {
        const batch = { date: today(), mixMl: ui.size, ...ui.recipe, outcome };
        gel.batches.push(batch);
        save();
        const next = nextRecipe(batch);
        ui.recipe = { alginatePct: next.alginatePct, bathPct: next.bathPct };
        ui.tip = next;
        rerender();
      }
    }, t(`gelOut_${outcome}`)))),
    tip ? h('p', { class: tip.tip === 'beads' ? 'big' : 'alert' },
      t(`gelTip_${tip.tip}`, { alg: f.fmtNum(tip.alginatePct, 1), bath: f.fmtNum(tip.bathPct, 1) })) : null,
    gel.batches.length ? h('details', { class: 'why' }, h('summary', {}, `${t('gelBatches')} (${f.fmtNum(gel.batches.length)})`),
      h('ul', { class: 'list' }, [...gel.batches].reverse().map(b => h('li', {}, t('gelBatchRow', {
        date: b.date, ml: f.fmtNum(b.mixMl), alg: f.fmtNum(b.alginatePct, 1), bath: f.fmtNum(b.bathPct, 1), out: t(`gelOut_${b.outcome}`)
      }))))) : null));

  // ---------- 2. Salt test ----------
  const advice = last ? mixAdvice({ wellDsm: last.wellDsm, roDsm: last.roDsm, crop: p.crop }) : null;
  const waters = [];
  if (last) {
    waters.push(['ro', last.roDsm], ['well', last.wellDsm]);
    if (advice?.status === 'mix') waters.push(['mix', advice.mixDsm]);
  }
  waters.push(['other', null]);
  if (!waters.some(([k]) => k === ui.water)) ui.water = waters[0][0];
  const picked = waters.find(([k]) => k === ui.water);
  const saltIn = field(t('gelWaterSalt'), { placeholder: 'ppm' });
  const before = field(t('gelBefore'));
  const after = field(t('gelAfter'));
  const effect = saltEffect(gel.swells);
  const effectText = () => {
    const salt = effect.status === 'limit' ? effect.limit : effect.upTo;
    return t(`gelEffect_${effect.status}`, {
      drop: effect.drop > 0 ? f.pct(effect.drop) : f.pct(0),
      salt: salt !== undefined ? f.fmtSalt(salt, unit) : '', unit: f.unitLabel(unit)
    });
  };
  view.append(card(t('gelSaltTitle'),
    note(t('gelSaltHow'), ''),
    h('p', { class: 'label' }, t('gelWater')),
    chipRow(waters.map(([k, dsm]) => [k, dsm === null ? t(`gelWater_${k}`) : `${t(`gelWater_${k}`)} · ${f.fmtSalt(dsm, unit)} ${f.unitLabel(unit)}`]),
      ui.water, v => { ui.water = v; }),
    picked[1] === null ? h('div', {},
      chipRow(['ppm', 'uS', 'mS'].map(u => [u, f.unitLabel(u)]), unit, u => { ui.unit = u; }),
      saltIn.el) : null,
    h('div', { class: 'fields' }, before.el, after.el),
    h('button', {
      type: 'button',
      onclick: () => {
        const b = num(before.input.value), a = num(after.input.value);
        const dsm = picked[1] ?? toDsm(num(saltIn.input.value), unit);
        if (!(b > 0) || !(a >= 0) || !Number.isFinite(dsm)) { alert(t('errNumber')); return; }
        gel.swells.push({ date: today(), water: ui.water, dsm, beforeG: b, afterG: a });
        save();
        rerender();
      }
    }, t('btnSaveTest')),
    gel.swells.length ? h('ul', { class: 'list' }, gel.swells.map(s => h('li', {}, t('gelSwellRow', {
      date: s.date, water: t(`gelWater_${s.water}`), salt: f.fmtSalt(s.dsm, unit), unit: f.unitLabel(unit), up: signedPct(uptake(s), f)
    })))) : null,
    h('p', { class: effect.status === 'limit' ? 'big alert' : 'big' }, effectText()),
    effect.rough ? note(t('gelEffectRough'), 'small') : null,
    note(t('gelEffectRule'))));

  // ---------- 3. Pot test ----------
  const poured = field(t('gelPoured'), { value: '100' });
  poured.el.classList.add('wide');
  const dSand = field(t('gelDrainSand'));
  const dGel = field(t('gelDrainGel'));
  const lSand = field(t('gelLostSand'));
  const lGel = field(t('gelLostGel'));
  const lastPot = gel.pots[gel.pots.length - 1];
  const potText = pot => {
    const res = potTest(pot);
    const parts = [t('gelPotResult', { gel: f.fmtNum(res.heldGel), sand: f.fmtNum(res.heldSand) })];
    parts.push(res.extraMl > 0
      ? t('gelPotMore', { extra: f.fmtNum(res.extraMl), pct: res.extraPct !== null ? f.pct(res.extraPct) : '' })
      : t('gelPotLess'));
    if (res.slowerDrying !== null && res.slowerDrying > 0) parts.push(t('gelPotDry', { pct: f.pct(res.slowerDrying) }));
    return parts.join(' ');
  };
  view.append(card(t('gelPotTitle'),
    note(t('gelPotHow'), ''),
    countdown(5),
    h('div', { class: 'fields' }, poured.el, dSand.el, dGel.el, lSand.el, lGel.el),
    h('button', {
      type: 'button',
      onclick: () => {
        const pot = {
          date: today(), pouredMl: num(poured.input.value), drainedSandMl: num(dSand.input.value), drainedGelMl: num(dGel.input.value),
          lostSandG: lSand.input.value.trim() ? num(lSand.input.value) : null,
          lostGelG: lGel.input.value.trim() ? num(lGel.input.value) : null
        };
        try { potTest(pot); } catch (e) { alert(t('errPot')); return; }
        gel.pots.push(pot);
        save();
        rerender();
      }
    }, t('btnSaveTest')),
    lastPot ? h('p', { class: 'big' }, potText(lastPot)) : null,
    gel.pots.length > 1 ? h('ul', { class: 'list' }, gel.pots.map(pot => {
      const res = potTest(pot);
      return h('li', {}, t('gelPotRow', { date: pot.date, gel: f.fmtNum(res.heldGel), sand: f.fmtNum(res.heldSand) }));
    })) : null));

  // ---------- 4. Gel + water plan ----------
  view.append(card(t('gelPlanTitle'), ...planLines({ state, t, f, unit, effect }).map(([text, cls]) => h('p', { class: cls || '' }, text)),
    !p ? h('button', { type: 'button', onclick: () => showView('chat') }, t('btnGoChat')) : null));

  // ---------- Share ----------
  view.append(card(t('gelShareTitle'),
    h('div', { class: 'choices' }, waButton(t('btnShareGel'), gelSummary(gel, t, f, unit))),
    note(t('farmShareNote'))));
}

// The plan, as [text, cssClass] lines. Also used for the gel card on "My farm".
export function planLines({ state, t, f, unit, effect = saltEffect(state.gel.swells) }) {
  const p = state.profile;
  if (!p) return [[t('gelPlanNoFarm')]];
  const last = state.readings[state.readings.length - 1];
  const lines = [[t('gelPlanSoak', { ro: f.fmtSalt(last.roDsm, unit), unit: f.unitLabel(unit) })], [t('gelPlanWhy'), 'muted small']];
  if (last.plants === 'stressed') {
    lines.push([t('farmMixPaused'), 'alert']);
  } else {
    const mix = gelMix({ wellDsm: last.wellDsm, roDsm: last.roDsm, crop: p.crop }, effect);
    if (mix.gelLimited) {
      lines.push(mix.status === 'mix'
        ? [t('gelPlanMixTight', { b: f.bucketWord(mix.bucketsPer10), crop: f.bucketWord(mix.forCrop.bucketsPer10) }), 'big']
        : [t('gelPlanMixNone'), 'big']);
    } else if (mix.forCrop.status === 'mix') {
      lines.push(['need-more', 'need-spread', 'no-uptake'].includes(effect.status)
        ? [t('gelPlanMixWait')]
        : [t('gelPlanMixSame', { b: f.bucketWord(mix.bucketsPer10) }), 'big']);
    }
  }
  const pot = state.gel.pots[state.gel.pots.length - 1];
  if (pot) {
    const res = potTest(pot);
    if (res.extraMl > 0) lines.push([t('gelPlanPot', { extra: f.fmtNum(res.extraMl) })]);
  }
  return lines;
}

export { stopTimers as stopGelTimers };
