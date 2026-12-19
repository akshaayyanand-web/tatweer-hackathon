# Mizan Gel (ميزان)

**Water beads made from date palm waste, and a free app that keeps the salt away from them.**

**Try it now (works on a phone):** https://akshaayyanand-web.github.io/tatweer-hackathon/app/

**Judges: start with [`JUDGES.md`](JUDGES.md)** (what is live, what is sample data, how it works, and where the new parts are in the code).
Set up the example farm in Chat (bucket 10 L, clean pipe 30 s, brine pipe 60 s, RO runs 8 h a
day, well water 6000 ppm, RO water 300 ppm, well location `23.12, 53.77`, near Liwa), then open
the **Gel lab** tab.

Tatweer Hackathon Edition 2, Track 1: Environment. Built for farm and ezba owners in Al Dhafra,
and the workers who water their plants.

## The problem

Al Dhafra's sand drains fast, so a lot of irrigation water runs straight past the roots. That
water comes from wells that are running down and getting saltier. Many farms run a small RO
unit to clean it, which costs money and dumps salty brine near the same well.

A hydrogel mixed into the root zone can soak water up and give it back slowly. Date palm
fronds, a waste product on almost every farm here, can be part of one. **But salt is a gel's
weak spot.** Salty water makes any gel hold less, and the sodium in it slowly breaks down
alginate beads. Most farms here water with salty well water or a mix. A gel on its own isn't
enough. It needs low-salt water, and nobody tells farmers how salty is too salty for it.

## What we made

**1. Mizan Gel.** Beads made from dried palm leaf powder and food-grade sodium alginate, set in a
calcium chloride bath. Every ingredient is cheap and food-safe, and there's no lye or lab
chemical. **Status: prototype.** Two testers made our first recipe and got a thick liquid, not
beads. We fixed the recipe. When our chemistry teacher tester made it again, it formed beads.
How much water the beads hold, in salty water and in sand, is the next test. Lab notes:
[`experiments/hydrogel/`](experiments/hydrogel/README.md).

**2. The Mizan app**, the gel's salt coach. It's a chat-style phone app in English and Arabic, with a **Gel lab** tab:

- **Make a batch.** Scales the recipe for 100 ml, 500 ml or 1 L, with a 20-minute setting
  timer. Tell it how the batch came out (beads, runny, one lump, soft) and it explains why,
  then adjusts the next recipe. This came straight from our testers' runny first batch.
- **Salt test.** Weigh a spoonful of beads, soak it for an hour in RO water, then in well
  water, and weigh again. The app shows how much your own water's salt cuts what the gel
  takes up, and the salt level where it stops working well.
- **Pot test.** Two cups of sand, one with gel, with a 5-minute drainage timer. It shows how
  much extra water the gel held, and how much slower it dried by the next day.
- **Gel and water plan.** It tells you to soak the gel in your RO water first (the least salty
  water on the farm). It then works out a **gel-aware mix**: how much well water you can add to
  the RO water without going past your crop's FAO salt limit *or* the gel's limit from your own
  salt test.
- **Share.** One tap sends your gel results on WhatsApp.

The rest of the app makes the low-salt water the gel needs, and keeps it coming:

- **Bucket test.** Time a bucket filling from the RO's clean pipe and its brine pipe, with a
  stopwatch and a picture guide. You get litres pumped, cleaned and dumped every day.
- **Crop-safe mix.** For 10 crops, it works out how much well water can safely go back into the
  RO water, using FAO limits with a 15% margin, with the maths shown. Less RO time means less
  pumping and less brine.
- **Weekly check.** It spots a wearing-out membrane, charts the well's salt, and asks how the
  plants look. A white crust gets salt-flushing advice, and stressed plants pause the mix.
- **Bir Watch.** An opt-in shared map of well salt, rounded to about 1 km.
- **WhatsApp.** Summaries go to the RO technician or the farm worker. A full WhatsApp bot
  version of the RO chat is in `bot/`.

Everything stays on the phone unless you choose to share. It costs nothing to run.

## What's new here

Hydrogels aren't new. Polyacrylate crystals are sold in the UAE, TII and Gracia are trialling
plant-based gels at Al Bahia, and researchers have made gels from date palm waste. What we
haven't found anywhere is **a gel matched to the farm's own water**: a kitchen-scale test of
how a farmer's well salt affects the gel, and mixing advice that protects both the crop and
the gel. That needs the RO and salt data Mizan already collects.

## How real people tested it

- **The app:** a school security guard who looks after the school garden, and a lawyer who
  owns borewell farms in India, used it while we guided them. See [`proof/TESTING.md`](proof/TESTING.md).
- **The gel:** a school chemistry teacher and the same security guard made our first recipe at
  home. Both got a thick liquid, not beads. Both asked for a side-by-side test and a salt-water
  test, and that's what the Gel lab's salt test and pot test are. The teacher then made it
  again, and this time it formed beads.
- **A farm supply shop in Al Dhafra:** we showed Mizan Gel and the app to Al Mohandas
  Agricultural Materials Co.
  They said sandy soil doesn't hold water and palm waste is easy to get here, and that farmers
  will ask how long the beads last, whether they work with salty groundwater, and whether they
  affect plants. We added a bead-life test and a plant test, and will show results before any
  claims. See [`proof/TESTING.md`](proof/TESTING.md). See
  [`experiments/hydrogel/`](experiments/hydrogel/README.md).

## Changes since Milestone 3

- **The gel is now the main product, and the app is built around it.** We added the new
  **Gel lab** tab: a recipe scaler, a batch fixer, a salt test, a pot test, timers, a gel and
  water plan, and WhatsApp sharing.
- Added a gel-aware mix: the well-water mix is cut further if your own salt test shows the gel
  failing before the crop's limit. It's never made bigger.
- Added a Mizan Gel card to My farm and a Gel lab button to the chat menu.
- Updated the tagline, the testing record and the gel lab notes. Added 8 tests (38 in total).
- The gel's second try: the chemistry teacher made it again and it formed beads. Water-holding
  is not measured yet.
- Interviewed Al Mohandas Agricultural Materials Co., a farm supply shop in Al Dhafra, and added a bead-life test and a plant test to
  the gel plan because of it.
- Added a demo video with voiceover (`video/`, made in code with Remotion).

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

The tests cover the gel maths in `app/js/gel.js` (recipe scaling, the batch fixer, salt effect,
the gel-aware mix and the pot test) and the RO maths in `app/js/calc.js` (flows, recovery, the
mix, savings, RO health, the well trend). They also cover the WhatsApp bot: the full chat in
English and Arabic, webhook signatures, and that phone numbers are never stored.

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

- Your name, your farm name, every reading and every gel test stay in your phone's storage (`localStorage`).
- If you agree to share, only three things leave the phone: a rough location (about 1 km),
  your well's salt number, and the date. No names, no phone numbers.
- "Start over" on the My farm page wipes the farm. Gel lab results are kept, because they are experiments.

## Where the numbers come from

- Crop salt limits: FAO Irrigation and Drainage Paper 29, *Water quality for agriculture*
  (Ayers & Westcot), Table 4 (https://www.fao.org/4/t0234e/T0234E03.htm). ECw at 100% yield,
  in dS/m: date palm 2.7, alfalfa 1.3, Bermuda grass 4.6, barley (forage) 4.0, sorghum 4.5,
  tomato 1.7, cucumber 1.7, zucchini 3.1, pepper 1.0, orange 1.1. Mizan aims for 85% of that.
- Salt bands on the map: FAO Paper 29, Table 1 (under 0.7, 0.7 to 3, over 3 dS/m). We split
  "over 3" at 8 so the map is easier to read.
- Unit conversion: 500 ppm per dS/m. This is the cautious end of the usual 500 to 700 range.
- One tanker = 1,000 imperial gallons = 4,546 L.
- Gel recipe: 1% palm powder and 2% sodium alginate (1.5 to 3% after adjustments), dripped into
  1 to 2% calcium chloride. "Working well" in the salt test means taking up at least 70% of what
  the gel takes up in your cleanest water. **That is our own rule of thumb, not a standard.**
  With only two waters tested, the app says its limit is a straight-line guess.

**Mizan is a helper, not an agronomist.** It always tells you to start with half the mix,
try the gel on one test row first, watch your plants, and check with an ADAFSA farm adviser.

## Layout

```
app/            the web app (vanilla JS, no framework)
  js/gel.js     gel lab maths: recipe, batch fixer, salt effect, gel-aware mix, pot test
  js/gel-view.js  the Gel lab tab
  js/calc.js    RO maths, pure functions
  js/i18n.js    every sentence, English + Arabic
  js/format.js  number formatting and reading typed numbers
  js/report.js  what Mizan tells the farmer (shared by app and bot)
  js/main.js    chat, My farm, map, tabs, WhatsApp share buttons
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
experiments/    Mizan Gel lab notes: recipe, round 1 results, round 2 test plan
video/          the promo animation, made in code with Remotion (see video/README.md)
```

Map tiles © OpenStreetMap contributors, via Leaflet.
