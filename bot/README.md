# Mizan on WhatsApp

The same Mizan chat, inside WhatsApp. A farmer messages the number, does the bucket test,
gets the mix advice, and comes back every week. Arabic or English, picked from their first message.

It uses the **official WhatsApp Cloud API** (from Meta) and a **Cloudflare Worker** (a tiny free
server). The maths and wording come straight from the web app (`app/js/`), so they always match.

## Try it first, no accounts needed

```bash
node bot/simulate.mjs
```

Type `hi` or `مرحبا`. Press buttons with `b1`, `b2`, `b3`. Send a location with
`/loc 23.12 53.77`. Jump a week ahead with `/days 7`.

## What it costs

Nothing at hackathon size:

| Part | Free amount | What we use |
|---|---|---|
| WhatsApp Cloud API | 1,000 replies a month per number (Meta pricing since 1 Oct 2026) | The bot only replies to farmers who message first |
| Cloudflare Workers | 100,000 requests a day | One request per message |
| Cloudflare KV storage | 1,000 saves a day | One save per message, so about 60 full setups a day |

If you add a payment method later, Meta only charges after the free 1,000. Without one,
messages past the limit just don't go out.

## Setup (about 30 minutes)

Meta and Cloudflare rename their menus often, so the names below might be slightly different.

### 1. Cloudflare (the server)

1. Make a free account at dash.cloudflare.com.
2. In a terminal, from this repo:
   ```bash
   cd bot
   npx wrangler login
   npx wrangler kv namespace create FARMS
   ```
3. Copy the `id` it prints into `wrangler.toml`, where it says `PASTE_KV_NAMESPACE_ID_HERE`.
4. Deploy:
   ```bash
   npx wrangler deploy
   ```
   It prints your bot's address, like `https://mizan-bot.yourname.workers.dev`. Open it.
   You should see "Mizan WhatsApp bot is running. 🌴".

### 2. Meta (the WhatsApp number)

1. Go to developers.facebook.com, log in, then **My Apps → Create app**.
   Pick the WhatsApp use case ("Connect with customers through WhatsApp").
   It will ask you to make a business portfolio. Any name is fine, e.g. "Mizan".
2. Open **WhatsApp → API Setup**. Meta gives you a free **test number**.
3. Under "To", **add the phone numbers of the people testing** (yours first). Each one gets a
   code on WhatsApp to confirm. The test number can only talk to these numbers.
4. Copy the **Phone number ID** into `wrangler.toml` (`PHONE_NUMBER_ID = "..."`).
5. Copy the **temporary access token**. It lasts 24 hours. Step 5 below makes a lasting one.

### 3. Secrets

These never go in the repo. Each command asks you to paste the value:

```bash
npx wrangler secret put WHATSAPP_TOKEN
```

```bash
npx wrangler secret put APP_SECRET
```

```bash
npx wrangler secret put VERIFY_TOKEN
```

```bash
npx wrangler secret put KEY_SALT
```

- `WHATSAPP_TOKEN`: the access token from step 2.5.
- `APP_SECRET`: Meta app dashboard, **App settings → Basic → App secret**.
- `VERIFY_TOKEN`: make up any word, like `palm-water-2026`. You'll type it again in step 4.
- `KEY_SALT`: any long random text. It scrambles phone numbers before they are stored.

Then deploy again:

```bash
npx wrangler deploy
```

### 4. Connect Meta to the bot

1. In the Meta dashboard: **WhatsApp → Configuration → Webhook → Edit**.
2. Callback URL: your bot address plus `/webhook`, e.g. `https://mizan-bot.yourname.workers.dev/webhook`
3. Verify token: the word you chose for `VERIFY_TOKEN`.
4. **Verify and save**. Then under webhook fields, **subscribe to `messages`**.

Now message the test number from your phone: `hi` or `مرحبا`. Mizan should answer.

### 5. A token that doesn't expire (before you film the demo)

The temporary token dies after 24 hours. To get a lasting one:

1. Go to business.facebook.com, then **Settings → Users → System users → Add** (role: Admin).
2. **Assign assets**: your app, with full control.
3. **Generate token**: pick your app, then tick `whatsapp_business_messaging` and
   `whatsapp_business_management`.
4. Save it with `npx wrangler secret put WHATSAPP_TOKEN` (no need to redeploy).

### 6. Put the bot in the web app (optional)

In `app/js/config.js`, set `BOT_NUMBER` to the bot's number, digits only with country code.
The My farm page then shows "Chat with Mizan on WhatsApp".

## Talking to the bot

Farmers mostly tap buttons. They can also type:

| English | Arabic | Does |
|---|---|---|
| week | أسبوع / فحص | add this week's reading |
| farm | مزرعتي | farm summary, ready to forward to the RO technician |
| english | عربي | switch language |
| cancel | الغاء | stop the current questions |
| delete | امسح | forget everything about this farm |
| help | مساعدة | list of commands |

Location questions take a WhatsApp location pin (📎 → Location) or a Google Maps link.
The crop question is a WhatsApp list menu (10 crops). The first bucket test comes with a
picture guide, sent from `GUIDE_IMAGE_URL` in `wrangler.toml` (the PNG in `app/img/`).

## If something doesn't work

Watch what the bot is doing live:

```bash
npx wrangler tail
```

| You see | It means |
|---|---|
| No reply, and nothing in `tail` | The webhook isn't connected, or `messages` isn't subscribed (step 4) |
| `401 Bad signature` in `tail` | `APP_SECRET` is wrong |
| `WhatsApp send failed 401` / code `190` | The token expired. Do step 5 |
| Code `131030` | That phone number isn't on the test number's list (step 2.3) |
| Meta says the webhook can't be verified | `VERIFY_TOKEN` doesn't match, or the URL is missing `/webhook` |

## Privacy

- Farms are stored under a scrambled (hashed) phone number, never the number itself.
- Only what the farmer types is stored: name, farm name, crop, readings, and locations if they share them.
- `delete` / `امسح` wipes it right away.
- The shared well map gets the same as from the app: a rough location (about 1 km), the salt
  number and the date. It only happens if the farmer says yes.
- Be honest with testers: with the Cloud API, messages to a business pass through Meta's servers.

## Known gaps (for the "what's next" slide)

- **No weekly reminders.** A message the bot starts is a paid template message, so the
  farmer has to say "week". A reminder template is cheap, but it isn't free.
- **Voice notes aren't understood yet.** Many farmers prefer them. Speech-to-text is the next step.
- **Two messages sent in the same second** can overwrite each other in KV storage. That's fine
  at this size. Cloudflare Durable Objects would fix it.
- **Urdu and Hindi.** A lot of farm workers run the RO. A native speaker needs to translate `app/js/i18n.js`.
