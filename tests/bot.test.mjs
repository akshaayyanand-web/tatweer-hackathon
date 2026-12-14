// Tests for the WhatsApp bot. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../bot/src/conversation.js';
import { parseWebhook, toGraphBody, sign, userKey } from '../bot/src/whatsapp.js';
import worker from '../bot/src/worker.js';

const text = t => ({ kind: 'text', text: t });
const btn = id => ({ kind: 'button', id, title: id });

// Feed a list of inputs through the bot, like a real chat.
function chat(inputs, { state = null, today = '2026-12-01' } = {}) {
  let out = [];
  let effects = [];
  for (const input of inputs) {
    const r = handle(state, input, { today });
    state = r.deleted ? null : r.state;
    out = out.concat(r.out);
    effects = effects.concat(r.effects);
  }
  return { state, out, effects, texts: out.map(m => m.text) };
}

const SETUP_EN = [
  text('hi'), text('Saeed'), text('Al Nakheel'), btn('ans:dates'),
  text('10'), text('30'), text('60'), text('8'),
  btn('ans:ppm'), text('6000'), text('300'),
  text('60'), { kind: 'location', lat: 23.1234, lon: 53.7765 }, text('23.1260, 53.7800'), btn('ans:yes')
];

test('full setup in English gives the same advice as the app', () => {
  const { state, texts, effects, out } = chat(SETUP_EN);
  assert.equal(state.lang, 'en');
  assert.equal(state.flow, null);
  assert.equal(state.profile.name, 'Saeed');
  assert.equal(state.profile.crop, 'dates');
  assert.equal(state.readings.length, 1);
  assert.ok(texts.some(t => t.includes('14,400 L out of the ground')));
  assert.ok(texts.some(t => t.includes('add 1.5 buckets of well water')));
  assert.ok(texts.some(t => t.includes('460 m from your well')));
  assert.equal(effects.length, 1);
  assert.equal(effects[0].type, 'share');
  // ten crops: too many for buttons, so they come as a WhatsApp list
  const cropQ = out.find(m => m.text.startsWith('What does most of the RO water go to'));
  assert.equal(cropQ.list.rows.length, 10);
  assert.equal(cropQ.list.rows[0].id, 'ans:dates');
  assert.ok(cropQ.list.rows.every(r => r.title.length <= 24));
  // the picture guide comes right before the first timing question
  const guideAt = out.findIndex(m => m.image === 'bucket-guide');
  assert.ok(guideAt > 0);
  assert.ok(out[guideAt + 1].text.startsWith('Hold it under the clean water pipe'));
});

test('a first message in Arabic switches the bot to Arabic', () => {
  const { state, texts } = chat([text('السلام عليكم')]);
  assert.equal(state.lang, 'ar');
  assert.ok(texts[0].includes('أنا ميزان'));
});

test('Arabic digits and typed button labels work', () => {
  const { state } = chat([
    text('مرحبا'), text('سعيد'), text('مزرعتي'), text('النخيل'),
    text('١٠'), text('٣٠'), text('٦٠'), text('٨'), text('ppm'), text('٦٠٠٠'), text('٣٠٠'),
    text('تخطي'), text('تخطي')
  ]);
  assert.equal(state.flow, null);
  assert.equal(state.profile.crop, 'dates');
  assert.equal(state.profile.bucketL, 10);
  assert.equal(state.profile.costPerDay, null);
  assert.equal(state.profile.well, null);
});

test('a bad number is asked again, not saved', () => {
  const { state, texts } = chat([text('hi'), text('Saeed'), text('Farm'), btn('ans:dates'), text('lots')]);
  assert.equal(state.flow.draft.bucketL, undefined);
  assert.equal(texts.at(-1), 'Please type a number above zero.');
});

test('a salt reading can carry its own unit', () => {
  const steps = SETUP_EN.slice(0, 9).concat([text('12 mS/cm'), text('0.6 mS')]);
  const { state } = chat(steps);
  assert.equal(state.flow.draft.unit, 'mS');
  assert.equal(state.flow.draft.wellDsm, 12);
});

test('weekly check spots a tired membrane and a saltier well', () => {
  const first = chat(SETUP_EN, { today: '2026-11-22' }).state;
  const { state, texts } = chat(
    [text('week'), text('34'), text('50'), text('8'), text('6900'), text('420'), btn('ans:good')],
    { state: first, today: '2026-12-06' }
  );
  assert.equal(state.readings.length, 2);
  assert.ok(texts.some(t => t.includes('down from 67%')));
  assert.ok(texts.some(t => t.includes('300 → 420 ppm')));
  assert.ok(texts.some(t => t.includes('15% saltier than 14 days ago')));
  assert.ok(texts.some(t => t.includes('add 1 bucket of well water')));
  assert.equal(state.readings[1].plants, 'good');
});

test('stressed plants pause the mix in the bot', () => {
  const first = chat(SETUP_EN, { today: '2026-11-22' }).state;
  const { state, texts } = chat(
    [text('week'), text('34'), text('50'), text('8'), text('6900'), text('420'), btn('ans:stressed')],
    { state: first, today: '2026-12-06' }
  );
  assert.ok(texts.some(t => t.includes('go back to RO water only')));
  assert.ok(!texts.some(t => t.includes('of well water. The mix comes out')));
  const farm = chat([text('farm')], { state });
  assert.ok(farm.texts[0].includes('Paused: the plants looked stressed'));
});

test('setup explains the RO in plain words before the bucket test', () => {
  const { out } = chat(SETUP_EN.slice(0, 4));
  assert.ok(out.at(-1).text.startsWith('Quick idea of how your RO works'));
  assert.ok(out.at(-1).text.includes('How many litres does it hold?'));
});

test('farm summary, cancel, language switch and delete', () => {
  const s = chat(SETUP_EN).state;
  const farm = chat([btn('menu:farm')], { state: s });
  assert.ok(farm.texts[0].startsWith('Mizan check for Al Nakheel'));

  const cancelled = chat([text('week'), text('cancel')], { state: s });
  assert.equal(cancelled.state.flow, null);
  assert.equal(cancelled.state.readings.length, 1);

  const ar = chat([text('عربي')], { state: s });
  assert.equal(ar.state.lang, 'ar');

  const gone = handle(s, text('delete'), {});
  assert.equal(gone.deleted, true);
  assert.equal(gone.state, null);
});

test('button messages respect WhatsApp limits', () => {
  const body = toGraphBody('971500000000', {
    text: 'x'.repeat(2000),
    buttons: [{ id: 'a', title: 'A very very long button title' }, { id: 'b', title: 'B' }, { id: 'c', title: 'C' }, { id: 'd', title: 'D' }]
  });
  assert.equal(body.interactive.body.text.length, 1024);
  assert.equal(body.interactive.action.buttons.length, 3);
  assert.ok(body.interactive.action.buttons.every(b => b.reply.title.length <= 20));
});

test('list and picture messages use the Cloud API format', () => {
  const list = toGraphBody('971500000000', { text: 'Pick one', list: { button: 'Choose', rows: [{ id: 'ans:dates', title: 'Date palms' }] } });
  assert.equal(list.interactive.type, 'list');
  assert.equal(list.interactive.action.sections[0].rows[0].id, 'ans:dates');
  const pic = toGraphBody('971500000000', { text: 'How to', imageUrl: 'https://example.org/a.png' });
  assert.equal(pic.type, 'image');
  assert.equal(pic.image.link, 'https://example.org/a.png');
});

test('a new crop from the list gives its own safe mix', () => {
  const steps = SETUP_EN.map(i => (i.kind === 'button' && i.id === 'ans:dates' ? btn('ans:tomato') : i));
  const { state, texts } = chat(steps);
  assert.equal(state.profile.crop, 'tomato');
  // tomato limit is 1.7 dS/m: much less room than date palms
  assert.ok(texts.some(t => t.includes('Good news for your tomatoes') && t.includes('add 0.5 buckets')));
});

test('webhook parsing reads text, buttons and locations', () => {
  const found = parseWebhook({
    entry: [{
      changes: [{
        field: 'messages',
        value: {
          messages: [
            { from: '971501', id: 'm1', type: 'text', text: { body: 'hi' } },
            { from: '971501', id: 'm2', type: 'interactive', interactive: { type: 'button_reply', button_reply: { id: 'ans:dates', title: 'Date palms' } } },
            { from: '971501', id: 'm3', type: 'location', location: { latitude: 23.1, longitude: 53.7 } },
            { from: '971501', id: 'm4', type: 'audio', audio: { id: 'x' } }
          ],
          statuses: [{ id: 'old', status: 'read' }]
        }
      }]
    }]
  });
  assert.deepEqual(found.map(f => f.input.kind), ['text', 'button', 'location', 'other']);
});

// ---------- the worker, with a fake KV store and a fake WhatsApp API ----------

function fakeEnv() {
  const store = new Map();
  return {
    store,
    APP_SECRET: 'app-secret',
    VERIFY_TOKEN: 'my-verify-word',
    WHATSAPP_TOKEN: 'token-123',
    PHONE_NUMBER_ID: '111222',
    GRAPH_VERSION: 'v26.0',
    KEY_SALT: 'salt',
    FARMS: {
      get: async (k, type) => (store.has(k) ? (type === 'json' ? JSON.parse(store.get(k)) : store.get(k)) : null),
      put: async (k, v) => { store.set(k, v); },
      delete: async k => { store.delete(k); }
    }
  };
}

const webhook = (from, id, body) => JSON.stringify({
  object: 'whatsapp_business_account',
  entry: [{ changes: [{ field: 'messages', value: { metadata: { phone_number_id: '111222' }, messages: [{ from, id, type: 'text', text: { body } }] } }] }]
});

async function post(env, raw, signature) {
  const req = new Request('https://bot.example/webhook', {
    method: 'POST', body: raw, headers: { 'x-hub-signature-256': signature ?? await sign(raw, env.APP_SECRET) }
  });
  return worker.fetch(req, env, undefined);
}

test('worker: webhook verification', async () => {
  const env = fakeEnv();
  const ok = await worker.fetch(new Request('https://bot.example/webhook?hub.mode=subscribe&hub.verify_token=my-verify-word&hub.challenge=42'), env);
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), '42');
  const bad = await worker.fetch(new Request('https://bot.example/webhook?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=42'), env);
  assert.equal(bad.status, 403);
});

test('worker: rejects unsigned messages', async () => {
  const env = fakeEnv();
  const res = await post(env, webhook('971501', 'm1', 'hi'), 'sha256=00');
  assert.equal(res.status, 401);
  assert.equal(env.store.size, 0);
});

test('worker: answers through the Cloud API, stores no phone numbers, ignores repeats', async () => {
  const env = fakeEnv();
  const sent = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts) => {
    sent.push({ url: String(url), auth: opts.headers.Authorization, body: JSON.parse(opts.body) });
    return new Response('{}', { status: 200 });
  };
  try {
    const raw = webhook('971501234567', 'wamid.1', 'hi');
    assert.equal((await post(env, raw)).status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].url, 'https://graph.facebook.com/v26.0/111222/messages');
    assert.equal(sent[0].auth, 'Bearer token-123');
    assert.equal(sent[0].body.to, '971501234567');
    assert.ok(sent[0].body.text.body.includes("I'm Mizan"));

    const [key] = [...env.store.keys()];
    assert.equal(key, await userKey('971501234567', 'salt'));
    assert.ok(!key.includes('971501234567'));
    assert.ok(!env.store.get(key).includes('971501234567'));

    // Same message delivered again: no second reply.
    await post(env, raw);
    assert.equal(sent.length, 1);

    // Next answer moves the chat on.
    await post(env, webhook('971501234567', 'wamid.2', 'Saeed'));
    assert.ok(sent.at(-1).body.text.body.includes('Nice to meet you, Saeed'));

    // "delete" removes everything.
    await post(env, webhook('971501234567', 'wamid.3', 'delete'));
    assert.equal(env.store.size, 0);
  } finally {
    globalThis.fetch = realFetch;
  }
});
