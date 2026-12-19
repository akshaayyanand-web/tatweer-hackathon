# For the judges

Everything you need to check Mizan Gel is on this page. Each section links to the code or file
behind it.

**Live app:** https://akshaayyanand-web.github.io/tatweer-hackathon/app/ (works on a phone,
in English and Arabic)

## Try it in 3 minutes

1. Open the live app. In **Chat**, set up the example farm:
   - bucket 10 L
   - clean pipe 30 s
   - brine pipe 60 s
   - RO runs 8 h a day
   - well water 6000 ppm
   - RO water 300 ppm
   - well location `23.12, 53.77`
2. Mizan tells you litres pumped, cleaned and dumped per day, and how much well water you can
   safely mix back in for your crop.
3. Open the **Gel lab** tab.
   - **Make a batch:** pick 500 ml. You get a scaled recipe and a 20-minute timer. Tap
     "Runny, no beads" and the next recipe gets stronger.
   - **Salt test:** enter two soaks, for example RO water 10 g → 15 g and well water 10 g → 12 g.
     The app shows how much your salt cuts the gel's uptake, and where it stops working well.
   - **Pot test:** for example, poured 100 ml, drained 62 ml from sand and 41 ml from sand + gel.
   - **Gel and water plan:** this now uses your own salt test.
4. Tap **Share on WhatsApp** to see the message a farmer would send.

Or run everything on your own machine:

```bash
cd app && python3 -m http.server 8000      # then open http://localhost:8000
node --test tests/*.test.mjs                # 38 tests, no install needed (Node 18+)
node bot/simulate.mjs                       # the WhatsApp bot, in your terminal
```

## What is real, and what is sample data

| Part | Status |
|---|---|
| The Mizan app (chat, My farm, Gel lab, timers, WhatsApp share, English and Arabic) | **Live.** Works on any phone at the link above. Every calculation runs in the app. |
| Gel lab maths (recipe, batch fixer, salt effect, gel-aware mix, pot test) | **Live and tested** (`tests/gel.test.mjs`). |
| RO maths (flows, crop-safe mix, RO health, well trend) | **Live and tested** (`tests/calc.test.mjs`). |
| Crop salt limits | **Real data**, from FAO Irrigation and Drainage Paper 29, Table 4. |
| The example farm numbers (6000 ppm well, 300 ppm RO, bucket times) | **Sample data.** They're an example farm, not a real farm's readings. |
| The results in the demo video (+50% / +20% uptake, 38 ml vs 59 ml, −60%) | **Sample data,** typed into the real app. They're labelled "Example data" on screen. |
| Mizan Gel, the beads | **Prototype.** The first recipe gave a thick liquid. After we changed the recipe, our chemistry teacher tester made it again and it **formed beads**. **We have not measured how much water the beads hold yet.** That's the next test. |
| WhatsApp bot (`bot/`) | **Code complete and tested** (`tests/bot.test.mjs`, `node bot/simulate.mjs`). **Not connected to a live WhatsApp number**, because that needs a Meta business account. Setup steps are in `bot/README.md`. |
| Shared well map, Bir Watch (`sync/`) | **Code complete, switched off.** `COMMUNITY_URL` in `app/js/config.js` is empty, so the map shows only your own well. Switching it on takes a Google Sheet (`sync/README.md`). |
| Hardware | None. Mizan is a phone app plus a home-made gel. The farm's own bucket, stopwatch and a cheap TDS meter are the "sensors". |

## Proof it was used

- **App testers:** a school security guard who looks after the school garden, and a lawyer who
  owns borewell farms. Both used the app while we guided them. What they said and what we
  changed is in [`proof/TESTING.md`](proof/TESTING.md).
- **Gel testers:** a chemistry teacher and the same guard made the first recipe at home. Both
  got a thick liquid, not beads. We changed the recipe, and the teacher's second try formed beads.
  The recipe, the results and the next tests are in
  [`experiments/hydrogel/README.md`](experiments/hydrogel/README.md).
- **Al Mohandas Agricultural Materials Co.,** a farm supply shop in Al Dhafra, was interviewed
  after seeing a demo. The shop agreed to be named. **This is our partner evidence.**
  Their questions led to the bead-life test and the plant test (see `proof/TESTING.md`).
- **Demo video:** `video/` (made in code with Remotion; `video/README.md`).

## How it works

```mermaid
flowchart LR
  subgraph Phone["Farmer's phone (all maths runs here)"]
    UI["Chat + My farm<br/>app/js/main.js"]
    GV["Gel lab tab<br/>app/js/gel-view.js"]
    CALC["RO maths<br/>app/js/calc.js"]
    GEL["Gel maths<br/>app/js/gel.js"]
    REP["What Mizan says<br/>app/js/report.js + i18n.js"]
    LS[("localStorage<br/>key: mizan-v1")]
  end
  Farmer(("Farmer:<br/>bucket times, TDS readings,<br/>bead weights, cup drainage")) --> UI
  Farmer --> GV
  UI --> CALC --> REP --> UI
  GV --> GEL --> GV
  GEL -- "gel's salt limit" --> CALC
  UI <--> LS
  GV <--> LS
  UI -- "Share (farmer taps)" --> WA["WhatsApp<br/>(wa.me link)"]
  GV -- "Share (farmer taps)" --> WA
  UI -. "opt-in: rough location<br/>(~1 km), salt, date" .-> MAP["Google Sheet<br/>sync/apps-script.gs"]
  BOT["WhatsApp bot<br/>bot/src (Cloudflare Worker)"] -- "same chat logic" --- REP
```

Key points:

- **No server is needed.** The app is static files on GitHub Pages. All the maths runs on the
  phone, and the data stays in the phone's `localStorage`.
- **The Gel lab feeds the water plan.** `saltEffect()` finds the salt level where the farmer's
  own gel stops working. `gelMix()` then passes that limit to `mixAdvice()`, which can only make
  the well-water share *smaller*, never bigger.
- **The bot and the app say the same thing,** because both use `app/js/report.js` and `app/js/i18n.js`.

### How the data is stored

Everything sits under one `localStorage` key, `mizan-v1`:

```js
{
  lang: 'en' | 'ar',
  profile: { name, farm, crop, bucketL, costPerDay, unit, well: { lat, lon }, pit, shareMap },
  readings: [ { date, cleanSec, brineSec, hours, wellDsm, roDsm, plants? } ],   // one per weekly check
  gel: {
    batches: [ { date, mixMl, alginatePct, bathPct, outcome } ],   // outcome: beads | liquid | lump | soft
    swells:  [ { date, water, dsm, beforeG, afterG } ],             // salt test soaks
    pots:    [ { date, pouredMl, drainedSandMl, drainedGelMl, lostSandG, lostGelG } ]
  }
}
```

Salt is stored in dS/m inside the app and shown in the farmer's own unit (ppm or dS/m), at
500 ppm per dS/m. If the farmer opts in to the shared map, only four things are sent: rough
latitude, rough longitude (rounded to about 1 km), well salt and the date. Names and phone
numbers are never sent. The bot stores farms under a salted hash of the phone number, never
the number itself (tested in `tests/bot.test.mjs`).

## Technical notes

- **Stack:** vanilla JavaScript ES modules, no framework, no build step, no dependencies. It
  can be added to the home screen (`app/manifest.webmanifest`). There's no offline cache yet,
  so it needs internet to open. Leaflet draws the map and loads only when the map is opened.
- **Code map:**
  - `app/js/gel.js`: the gel maths, written as pure functions.
  - `app/js/calc.js`: the RO maths, also pure functions.
  - `app/js/report.js`: turns the numbers into plain sentences.
  - `app/js/i18n.js`: every sentence in English and Arabic.
  - `app/js/main.js` and `app/js/gel-view.js`: the screens.
- **Tests:** `node --test tests/*.test.mjs` runs 38 tests on the maths, the reports and the bot.
- **Deploy:** `.github/workflows/pages.yml` runs the tests, then publishes `app/` to GitHub Pages.
- **Full details:** the README's "Run it", "WhatsApp bot" and "Shared well map" sections.

## What's new, and where to see it

Water-holding gels already exist, including plant-based ones and gels made from date palm
waste. What we haven't found is **a gel matched to the farm's own water**:

1. **The farmer measures their own salt effect, with a kitchen scale.**
   `saltEffect()` in [`app/js/gel.js`](app/js/gel.js) fits a straight line through the
   farmer's soaks. It finds the salt level where the gel takes up less than 70% of what it takes
   up in clean water. It never guesses past the saltiest water tested. With only two waters, it
   says the result is rough.
2. **The mix advice protects both the crop and the gel.**
   `gelMix()` in [`app/js/gel.js`](app/js/gel.js) takes the crop's FAO limit from `mixAdvice()`
   in [`app/js/calc.js`](app/js/calc.js) and lowers it to the gel's limit when the gel fails first.
3. **A batch fixer for home-made beads.** `nextRecipe()` in [`app/js/gel.js`](app/js/gel.js)
   changes the alginate and calcium after a failed batch. It came straight from our testers'
   runny first batch.
4. **It works with the RO unit many Al Dhafra farms already run.** It soaks the gel in the
   farm's least salty water, then mixes in only as much well water as is safe. That means less
   RO time and less brine.

Each of these has tests in [`tests/gel.test.mjs`](tests/gel.test.mjs).

## What we'd do next

1. Measure how much water the beads hold in RO water and in well water (Test 1 and Test 2 in
   `experiments/hydrogel/README.md`).
2. Run the bead-life test and the plant test that Al Mohandas asked for.
3. Show those results to farmers before recommending the gel more widely.
