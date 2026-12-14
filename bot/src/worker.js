// Mizan on WhatsApp: a Cloudflare Worker that receives WhatsApp Cloud API webhooks,
// runs the Mizan chat, and sends the replies back. Setup steps: bot/README.md.
//
// Settings (wrangler.toml [vars] or `wrangler secret put`):
//   FARMS            KV namespace where each farm's readings are kept
//   WHATSAPP_TOKEN   (secret) access token from Meta
//   APP_SECRET       (secret) your Meta app's App Secret, to check webhook signatures
//   VERIFY_TOKEN     (secret) any word you choose; type the same in Meta's webhook settings
//   KEY_SALT         (secret, optional) extra random text mixed into the phone-number hash
//   PHONE_NUMBER_ID  the WhatsApp phone number ID from Meta's API Setup page
//   GRAPH_VERSION    Graph API version, e.g. v26.0
//   COMMUNITY_URL    optional: the shared well map web app URL (see sync/README.md)
//   GUIDE_IMAGE_URL  optional: public link to the bucket-test picture (app/img/bucket-test.png)
import { handle } from './conversation.js';
import { parseWebhook, toGraphBody, verifySignature, userKey } from './whatsapp.js';
import { roughLocation } from '../../app/js/calc.js';

const uaeToday = () => new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10);

async function sendMessage(env, to, msg) {
  // Pictures need a public link. Without one, send the words only.
  if (msg.image) msg = env.GUIDE_IMAGE_URL ? { ...msg, imageUrl: env.GUIDE_IMAGE_URL } : { text: msg.text };
  const url = `https://graph.facebook.com/${env.GRAPH_VERSION || 'v26.0'}/${env.PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(toGraphBody(to, msg))
  });
  if (!res.ok) console.error('WhatsApp send failed', res.status, await res.text().catch(() => ''));
  return res.ok;
}

async function shareToMap(env, effect) {
  if (!env.COMMUNITY_URL || !effect.well) return;
  const spot = roughLocation(effect.well);
  try {
    await fetch(env.COMMUNITY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ lat: spot.lat, lon: spot.lon, wellDsm: Math.round(effect.wellDsm * 100) / 100, date: effect.date })
    });
  } catch (e) {
    console.error('Map share failed');
  }
}

export async function processPayload(payload, env) {
  for (const { from, id, input } of parseWebhook(payload)) {
    const key = await userKey(from, env.KEY_SALT || '');
    const saved = await env.FARMS.get(key, 'json');

    // WhatsApp sometimes delivers the same message twice. Answer it once.
    if (saved?.seen?.includes(id)) continue;

    const result = handle(saved, input, { today: uaeToday() });

    if (result.deleted) {
      await env.FARMS.delete(key);
    } else {
      result.state.seen = [...(saved?.seen || []), id].slice(-20);
      await env.FARMS.put(key, JSON.stringify(result.state));
    }

    // One after another, so they arrive in the right order.
    for (const msg of result.out) await sendMessage(env, from, msg);
    for (const effect of result.effects) if (effect.type === 'share') await shareToMap(env, effect);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname !== '/webhook') {
      return new Response('Mizan WhatsApp bot is running. 🌴', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }

    // Meta checks the webhook URL once, when you save it in the app dashboard.
    if (request.method === 'GET') {
      const ok = url.searchParams.get('hub.mode') === 'subscribe'
        && env.VERIFY_TOKEN
        && url.searchParams.get('hub.verify_token') === env.VERIFY_TOKEN;
      return ok ? new Response(url.searchParams.get('hub.challenge') || '') : new Response('Forbidden', { status: 403 });
    }

    if (request.method === 'POST') {
      const raw = await request.text();
      if (!(await verifySignature(raw, request.headers.get('x-hub-signature-256'), env.APP_SECRET))) {
        return new Response('Bad signature', { status: 401 });
      }
      let payload;
      try {
        payload = JSON.parse(raw);
      } catch (e) {
        return new Response('Bad JSON', { status: 400 });
      }
      // Answer Meta straight away; do the work in the background.
      const work = processPayload(payload, env).catch(e => console.error('Processing failed', e?.message));
      if (ctx?.waitUntil) ctx.waitUntil(work);
      else await work;
      return new Response('OK');
    }

    return new Response('Method not allowed', { status: 405 });
  }
};
