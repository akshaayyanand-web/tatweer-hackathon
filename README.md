# Mizan (ميزان)

**Keep more water in your well.**

A lot of Al Dhafra farms run a small RO unit to make salty well water usable. Most owners
have no idea how much water goes in, how much comes out clean, or how much gets dumped as
brine in a pit a few hundred metres from the same well.

Mizan is a phone app that talks you through it like a friend would:

1. **Bucket test.** Fill a bucket from the clean pipe and from the brine pipe, and time both
   with the built-in stopwatch. A picture guide shows how the first time. Mizan turns that into
   litres a day pumped, cleaned and dumped.
2. **Your mix.** For your crop (10 crops, from date palms and alfalfa to tomatoes and sorghum),
   it works out how much raw well water you can safely mix back into the RO water. It uses FAO
   salt limits with a safety margin, and a "Why this mix is safe" card shows the maths.
   Less RO time means less pumping and less brine.
3. **Weekly check.** Do the bucket test again each week. Mizan spots a dying membrane
   (less clean water, saltier RO water) and keeps a chart of your well's salt. It also asks how
   the plants and soil look: white crust gets salt-flushing advice, and stressed plants pause
   the mix. Good weeks are counted as proof the mix works.
4. **Bir Watch (well map).** If you say yes, your well's salt goes on a shared Al Dhafra map,
   rounded to about 1 km. Over time it shows which areas are turning salty.
5. **WhatsApp.** One tap sends the weekly summary to your RO technician, or the mix to your
   farm worker. There is also a full **Mizan WhatsApp bot** (`bot/`) that runs the same chat
   inside WhatsApp, using the official Cloud API on a free Cloudflare Worker.

English and Arabic (Gulf dialect). In the web app, everything stays on your phone unless you
choose to share.

## Run it

No install, no build step:

```bash
cd app && python3 -m http.server 8000
```

Then open http://localhost:8000. On a phone, use "Add to Home screen".

## Tests

```bash
node --test tests/*.test.mjs
```

The tests cover the maths in `app/js/calc.js` (flows, recovery, the mix, savings, RO health,
the well trend). They also cover the WhatsApp bot: the full chat in English and Arabic, webhook
signatures, and that phone numbers are never stored.

## WhatsApp bot

Try it in the terminal without any account:

```bash
node bot/simulate.mjs
```

Putting it on real WhatsApp takes about 30 minutes and is free. See [`bot/README.md`](bot/README.md).

## Put it online (free)

`.github/workflows/pages.yml` runs the tests, then puts the `app/` folder on GitHub Pages.
Do this once: repo **Settings → Pages → Source: GitHub Actions**.

## Shared well map

This part is optional. Without it, the map shows only your own well. To switch it on, follow
[`sync/README.md`](sync/README.md). It's a Google Sheet and about 10 minutes of setup.

## Privacy

- Your name, your farm name and every reading stay in your phone's storage (`localStorage`).
- If you agree to share, only three things leave the phone: a rough location (about 1 km),
  your well's salt number, and the date. No names, no phone numbers.
- "Start over" on the My farm page wipes everything.

## Where the numbers come from

- Crop salt limits: FAO Irrigation and Drainage Paper 29, *Water quality for agriculture*
  (Ayers & Westcot), Table 4 (https://www.fao.org/4/t0234e/T0234E03.htm). ECw at 100% yield,
  in dS/m: date palm 2.7, alfalfa 1.3, Bermuda grass 4.6, barley (forage) 4.0, sorghum 4.5,
  tomato 1.7, cucumber 1.7, zucchini 3.1, pepper 1.0, orange 1.1. Mizan aims for 85% of that.
- Salt bands on the map: FAO Paper 29, Table 1 (under 0.7, 0.7 to 3, over 3 dS/m). We split
  "over 3" at 8 so the map is easier to read.
- Unit conversion: 500 ppm per dS/m. This is the cautious end of the usual 500 to 700 range.
- One tanker = 1,000 imperial gallons = 4,546 L.

**Mizan is a helper, not an agronomist.** It always tells you to start with half the mix,
watch your plants, and check with an ADAFSA farm adviser.

## Layout

```
app/            the web app (vanilla JS, no framework)
  js/calc.js    all the maths, pure functions
  js/i18n.js    every sentence, English + Arabic
  js/format.js  number formatting and reading typed numbers
  js/report.js  what Mizan tells the farmer (shared by app and bot)
  js/main.js    chat, My farm, map, WhatsApp share buttons
  js/store.js   saving on the phone
  js/community.js + config.js   shared map (optional)
bot/            WhatsApp bot (Cloudflare Worker + WhatsApp Cloud API)
  src/conversation.js  the chat, pure logic
  src/whatsapp.js      webhook parsing, signatures, message format
  src/worker.js        the server
  simulate.mjs         try the bot in your terminal
sync/           Google Apps Script for the shared map
tests/          node:test unit tests
proof/          testing record: what testers said and what we changed
```

Map tiles © OpenStreetMap contributors, via Leaflet.
