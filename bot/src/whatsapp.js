// Small helpers for the WhatsApp Cloud API: read webhooks, check signatures, build replies.

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

// Meta signs every webhook with your App Secret (header X-Hub-Signature-256).
// We refuse anything that isn't signed, so nobody else can talk to the bot through the URL.
export async function verifySignature(rawBody, header, appSecret) {
  if (!appSecret || !header || !header.startsWith('sha256=')) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(appSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = hex(await crypto.subtle.sign('HMAC', key, enc.encode(rawBody)));
  const given = header.slice(7).toLowerCase();
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export async function sign(rawBody, appSecret) {
  const key = await crypto.subtle.importKey('raw', enc.encode(appSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return `sha256=${hex(await crypto.subtle.sign('HMAC', key, enc.encode(rawBody)))}`;
}

// We store farms under a hash of the phone number, never the number itself.
export async function userKey(waId, salt = '') {
  return `farm:${hex(await crypto.subtle.digest('SHA-256', enc.encode(`${salt}:${waId}`)))}`;
}

// Pull the incoming messages out of a webhook payload.
// Returns [{ from, id, input }] where input is what conversation.handle() expects.
export function parseWebhook(payload) {
  const found = [];
  for (const entry of payload?.entry || []) {
    for (const change of entry?.changes || []) {
      if (change?.field !== 'messages') continue;
      for (const m of change?.value?.messages || []) {
        if (!m?.from || !m?.id) continue;
        let input = { kind: 'other' };
        if (m.type === 'text' && typeof m.text?.body === 'string') {
          input = { kind: 'text', text: m.text.body };
        } else if (m.type === 'interactive' && m.interactive?.button_reply) {
          input = { kind: 'button', id: String(m.interactive.button_reply.id), title: String(m.interactive.button_reply.title || '') };
        } else if (m.type === 'interactive' && m.interactive?.list_reply) {
          input = { kind: 'button', id: String(m.interactive.list_reply.id), title: String(m.interactive.list_reply.title || '') };
        } else if (m.type === 'button' && m.button) {
          input = { kind: 'text', text: String(m.button.payload || m.button.text || '') };
        } else if (m.type === 'location' && Number.isFinite(m.location?.latitude) && Number.isFinite(m.location?.longitude)) {
          input = { kind: 'location', lat: m.location.latitude, lon: m.location.longitude };
        }
        found.push({ from: String(m.from), id: String(m.id), input });
      }
    }
  }
  return found;
}

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// Turn one { text, buttons?, list?, imageUrl? } message into a Cloud API request body.
// Limits: text 4096 chars; interactive body 1024 chars; 3 buttons with 20-char titles;
// list: 10 rows with 24-char titles; image caption 1024 chars.
export function toGraphBody(to, msg) {
  if (msg.imageUrl) {
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'image',
      image: { link: msg.imageUrl, caption: clip(msg.text, 1024) }
    };
  }
  if (msg.list?.rows?.length) {
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'interactive',
      interactive: {
        type: 'list',
        body: { text: clip(msg.text, 1024) },
        action: {
          button: clip(msg.list.button, 20),
          sections: [{ rows: msg.list.rows.slice(0, 10).map(r => ({ id: r.id.slice(0, 200), title: clip(r.title, 24) })) }]
        }
      }
    };
  }
  if (msg.buttons?.length) {
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: clip(msg.text, 1024) },
        action: {
          buttons: msg.buttons.slice(0, 3).map(b => ({ type: 'reply', reply: { id: b.id.slice(0, 256), title: clip(b.title, 20) } }))
        }
      }
    };
  }
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { body: clip(msg.text, 4096), preview_url: false }
  };
}
