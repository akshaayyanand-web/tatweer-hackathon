// The Mizan chat, for WhatsApp. Pure logic: no network, no storage.
//
//   handle(state, input, ctx) -> { state, out, effects, deleted }
//
// input:  { kind: 'text', text } | { kind: 'button', id, title } | { kind: 'location', lat, lon } | { kind: 'other' }
// out:    [{ text, buttons?: [{ id, title }] }]  messages to send back, in order
// effects: [{ type: 'share', well, wellDsm, date }]  things the worker should do
//
// It reuses the web app's maths (calc.js), wording (i18n.js) and reports (report.js),
// so the app and the bot always say the same thing.
import { makeT } from '../../app/js/i18n.js';
import { makeFormat, parseNum, parseSalt } from '../../app/js/format.js';
import { toDsm, parseLocation, CROP_CHOICES } from '../../app/js/calc.js';
import { setupMessages, weeklyMessages, techSummary } from '../../app/js/report.js';

const MAX_READINGS = 104; // two years of weekly checks

export const newState = (lang = 'en') => ({ lang, profile: null, readings: [], flow: null });

const isArabic = s => /[؀-ۿ]/.test(String(s || ''));
const norm = s => String(s || '').trim().toLowerCase()
  .replace(/[.!؟?]+$/, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/\s+/g, ' ');

const WORDS = {
  delete: ['delete', 'delete my data', 'forget me', 'امسح', 'احذف', 'مسح', 'امسح بياناتي'],
  cancel: ['cancel', 'stop', 'الغاء', 'وقف'],
  help: ['help', 'مساعده'],
  en: ['english', 'انجليزي'],
  ar: ['arabic', 'عربي'],
  weekly: ['week', 'weekly', 'weekly check', 'reading', 'اسبوع', 'فحص', 'فحص اسبوعي', 'قراءه'],
  farm: ['farm', 'my farm', 'summary', 'مزرعتي', 'مزرعه', 'ملخص']
};
const SKIP_WORDS = ['skip', 'no', 'تخطي', 'لا'];

function command(input) {
  if (input.kind === 'button' && input.id.startsWith('menu:')) return input.id.slice(5);
  if (input.kind !== 'text') return null;
  const n = norm(input.text);
  for (const [cmd, words] of Object.entries(WORDS)) if (words.includes(n)) return cmd;
  return null;
}

// ---------- the questions ----------

const capitalise = s => s.charAt(0).toUpperCase() + s.slice(1);

const num = (key, askKey, extra = {}) => ({ key, kind: 'number', ask: (d, t) => t(askKey), ...extra });
const BUCKET = [num('cleanSec', 'cleanSec'), num('brineSec', 'brineSec'), num('hours', 'hours')];
const SALT = [
  { key: 'wellDsm', kind: 'salt', ask: (d, t) => t('wellSalt') },
  { key: 'roDsm', kind: 'salt', ask: (d, t) => t('roSalt') }
];

const SETUP = [
  { key: 'name', kind: 'text', ask: (d, t) => t('botHello') },
  { key: 'farm', kind: 'text', ask: (d, t) => t('farmName', { name: d.name }) },
  {
    key: 'crop', kind: 'choice', ask: (d, t) => t('crop'),
    choices: t => CROP_CHOICES.map(k => [k, capitalise(t(`crop_${k}`))])
  },
  num('bucketL', 'bucket', { intro: 'roExplain', hint: 'bucketHint' }),
  { ...BUCKET[0], guide: true }, // first time: send the picture guide
  ...BUCKET.slice(1),
  { key: 'unit', kind: 'choice', ask: (d, t) => t('botUnit'), choices: () => [['ppm', 'ppm'], ['uS', 'µS/cm'], ['mS', 'mS/cm']] },
  { ...SALT[0], hint: 'saltHint' },
  SALT[1],
  num('costPerDay', 'cost', { optional: true }),
  { key: 'well', kind: 'location', optional: true, ask: (d, t) => t('botWellLoc') },
  { key: 'pit', kind: 'location', optional: true, when: d => !!d.well, ask: (d, t) => t('botPitLoc') },
  {
    key: 'shareMap', kind: 'choice', when: d => !!d.well, ask: (d, t) => t('shareMap'),
    choices: t => [['yes', t('botBtnYes')], ['no', t('botBtnNo')]]
  }
];

const WEEKLY = [
  ...BUCKET,
  ...SALT,
  {
    key: 'plants', kind: 'choice', ask: (d, t) => t('plantsQ'),
    choices: t => [['good', t('botPlantsGood')], ['crust', t('botPlantsCrust')], ['stressed', t('botPlantsStressed')]]
  }
];
const FLOWS = { setup: SETUP, weekly: WEEKLY };

function prompt(step, draft, t) {
  const text = (step.intro ? `${t(step.intro)}\n\n` : '') + step.ask(draft, t) + (step.hint ? `\n\n${t(step.hint)}` : '');
  if (step.kind === 'choice') {
    const options = step.choices(t).map(([value, title]) => ({ id: `ans:${value}`, title }));
    // WhatsApp allows 3 buttons; longer choices go in a list menu.
    return options.length > 3 ? { text, list: { button: t('botChoose'), rows: options } } : { text, buttons: options };
  }
  if (step.optional) return { text, buttons: [{ id: 'skip', title: t('botBtnSkip') }] };
  return { text };
}

// Read one answer. Returns { value } or { error: i18n key }.
function readAnswer(step, input, draft, t) {
  const text = input.kind === 'text' ? input.text.trim() : '';
  if (step.optional && ((input.kind === 'button' && input.id === 'skip') || SKIP_WORDS.includes(norm(text)))) {
    return { value: undefined };
  }
  switch (step.kind) {
    case 'text':
      return text ? { value: text.slice(0, 40) } : { error: 'botOnlyText' };
    case 'number': {
      const n = parseNum(text);
      return Number.isFinite(n) ? { value: n } : { error: 'errNumber' };
    }
    case 'choice': {
      const choices = step.choices(t);
      if (input.kind === 'button' && input.id.startsWith('ans:')) {
        const v = input.id.slice(4);
        if (choices.some(([value]) => value === v)) return { value: v };
      }
      const n = norm(text);
      const idx = parseNum(text);
      const hit = choices.find(([value, title], i) => n === norm(title) || n === value.toLowerCase() || idx === i + 1);
      return hit ? { value: hit[0] } : { error: 'botPickButton' };
    }
    case 'salt': {
      const { value, unit } = parseSalt(text);
      if (!Number.isFinite(value)) return { error: 'errNumber' };
      const u = unit || draft.unit || 'ppm';
      return { value: toDsm(value, u), unit: u };
    }
    case 'location': {
      if (input.kind === 'location') return { value: { lat: input.lat, lon: input.lon } };
      const loc = parseLocation(text);
      return loc ? { value: loc } : { error: 'errLocation' };
    }
    default:
      return { error: 'botOnlyText' };
  }
}

function menu(t, textKey = 'botMenu', vars = {}) {
  return {
    text: t(textKey, vars),
    buttons: [
      { id: 'menu:weekly', title: t('botBtnWeekly') },
      { id: 'menu:farm', title: t('botBtnFarm') },
      { id: 'menu:help', title: t('botBtnHelp') }
    ]
  };
}

// ---------- the main entry ----------

export function handle(prev, input, ctx = {}) {
  const today = ctx.today || new Date().toISOString().slice(0, 10);
  const firstWords = input.kind === 'text' ? input.text : '';
  const state = prev ? structuredClone(prev) : newState(isArabic(firstWords) ? 'ar' : 'en');
  const out = [];
  const effects = [];
  let t = makeT(state.lang);
  let f = makeFormat(state.lang, t);
  const reply = { state, out, effects, deleted: false };

  const currentStep = () => state.flow && FLOWS[state.flow.name][state.flow.i];

  const startFlow = (name, draft = {}) => {
    state.flow = { name, i: 0, draft };
    advance(false);
  };

  // Move to the next question that applies (or finish the flow).
  function advance(step = true) {
    const fl = state.flow;
    const steps = FLOWS[fl.name];
    if (step) fl.i++;
    while (fl.i < steps.length && steps[fl.i].when && !steps[fl.i].when(fl.draft)) fl.i++;
    if (fl.i < steps.length) {
      if (steps[fl.i].guide) out.push({ image: 'bucket-guide', text: `${t('guideSteps')}\n\n${t('botTimerTip')}` });
      out.push(prompt(steps[fl.i], fl.draft, t));
      return;
    }
    state.flow = null;
    if (fl.name === 'setup') finishSetup(fl.draft);
    else finishWeekly(fl.draft);
  }

  const readingFrom = d => ({
    date: today, cleanSec: d.cleanSec, brineSec: d.brineSec, hours: d.hours,
    wellDsm: d.wellDsm, roDsm: d.roDsm, ...(d.plants ? { plants: d.plants } : {})
  });

  function finishSetup(d) {
    state.profile = {
      name: d.name, farm: d.farm, crop: d.crop, bucketL: d.bucketL, costPerDay: d.costPerDay ?? null,
      unit: d.unit, well: d.well ?? null, pit: d.pit ?? null, shareMap: d.shareMap === 'yes'
    };
    state.readings = [readingFrom(d)];
    if (state.profile.shareMap) effects.push({ type: 'share', well: state.profile.well, wellDsm: d.wellDsm, date: today });
    for (const m of setupMessages(state.profile, state.readings, t, f)) out.push({ text: m });
    out.push(menu(t, 'comeBack'));
  }

  function finishWeekly(d) {
    const p = state.profile;
    p.unit = d.unit;
    state.readings.push(readingFrom(d));
    // Keep the very first reading: everything is compared against it.
    while (state.readings.length > MAX_READINGS) state.readings.splice(1, 1);
    if (p.shareMap && p.well) effects.push({ type: 'share', well: p.well, wellDsm: d.wellDsm, date: today });
    for (const m of weeklyMessages(p, state.readings, t, f)) out.push({ text: m });
    out.push(menu(t));
  }

  const cmd = command(input);

  if (cmd === 'delete') {
    return { state: null, out: [{ text: t('botDeleted') }], effects: [], deleted: true };
  }

  if (cmd === 'en' || cmd === 'ar') {
    state.lang = cmd;
    t = makeT(state.lang);
    f = makeFormat(state.lang, t);
    out.push({ text: t('botLanguage') });
    if (state.flow) out.push(prompt(currentStep(), state.flow.draft, t));
    else if (state.profile) out.push(menu(t));
    else startFlow('setup');
    return reply;
  }

  if (cmd === 'help') {
    out.push({ text: t('botHelp') });
    if (state.flow) out.push(prompt(currentStep(), state.flow.draft, t));
    else if (!state.profile) startFlow('setup');
    return reply;
  }

  if (cmd === 'cancel') {
    if (state.flow) {
      state.flow = null;
      out.push({ text: t('botCancelled') });
    }
    if (state.profile) out.push(menu(t));
    return reply;
  }

  // In the middle of questions: treat this message as the answer.
  if (state.flow) {
    const step = currentStep();
    if (input.kind === 'other') {
      out.push({ text: t('botOnlyText') }, prompt(step, state.flow.draft, t));
      return reply;
    }
    const ans = readAnswer(step, input, state.flow.draft, t);
    if (ans.error) {
      out.push(step.kind === 'choice' ? { ...prompt(step, state.flow.draft, t), text: t(ans.error) } : { text: t(ans.error) });
      return reply;
    }
    if (ans.unit) state.flow.draft.unit = ans.unit;
    if (ans.value !== undefined) state.flow.draft[step.key] = ans.value;
    advance();
    return reply;
  }

  // Someone new: say hello and start the setup.
  if (!state.profile) {
    startFlow('setup');
    return reply;
  }

  if (cmd === 'weekly') {
    out.push({ text: t('weeklyHello', { name: state.profile.name, bucketL: f.fmtNum(state.profile.bucketL, 1) }) });
    startFlow('weekly', { unit: state.profile.unit });
    return reply;
  }

  if (cmd === 'farm') {
    out.push({ text: techSummary(state.profile, state.readings, t, f) });
    out.push(menu(t, 'botForward'));
    return reply;
  }

  if (input.kind === 'other') out.push({ text: t('botOnlyText') });
  out.push(menu(t, 'welcomeBack', { name: state.profile.name }));
  return reply;
}
