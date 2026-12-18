# Mizan: the plan

Track 1, Environment: Protecting Al Dhafra's water and nature.

> **In one line:** Mizan is a free phone app that helps Al Dhafra farm owners use their RO
> unit smarter. That means less groundwater pumped and less brine dumped next to their own well.
> **Bir Watch**, inside the app, lets farms put their well's salt on a shared map so the
> region can see where the water is turning.

> **Update, 18 Dec: we changed direction.** The main product is now **Mizan Gel**, water
> beads made from date palm waste. The app is its salt coach: a new **Gel lab** tab makes the
> recipe, fixes failed batches, tests the gel against the farm's own water, and gives a gel-aware
> mixing plan. Everything below about the RO coach still holds, because the RO water is what
> keeps the gel working. See the README for the current story.

This is our working plan. It isn't a corporate document. If something here stops making
sense once we talk to real farmers, change it.

---

## 1. The problem, in plain words

Groundwater is most of Abu Dhabi's water, and farms use most of the groundwater.

- Groundwater covers **71%** of Abu Dhabi's water needs (EAD, reported Aug 2025).
- It's being pumped about **25 times faster** than rain puts it back. Levels in some areas drop
  **up to 5 m a year**. EAD has warned usable fresh groundwater could run out in about **50 years**.
- Around **97%** of the groundwater is already saline.

Since the water is salty, many farms run a small **reverse osmosis (RO) unit**. An ICBA
researcher put the number at about **1,200** small units on Abu Dhabi farms. Here's what
usually happens:

1. The pump pulls salty water from the well.
2. The RO splits it. Typically 60 to 75% comes out clean and the rest (25 to 40%) is **brine**,
   which is even saltier.
3. The brine goes into a pit or the sand, often close to the farm's own well.
4. It seeps down, and over the years the well gets saltier. A saltier well means the RO
   works harder, makes more brine, and so on.

Most owners can't answer three simple questions:
- How much water am I actually pumping a day?
- How much of it am I throwing away as brine?
- Do my palms even need water this clean?

That last one matters most. **Date palms handle a fair bit of salt** (FAO: full yield up to
about 2.7 dS/m). Lots of farms give them RO water that's way cleaner than they need. If you mix
some raw well water back in, the RO runs less. That means less pumping, less brine and less
diesel or electricity, and the palms are still fine.

Nobody is telling individual farms this with their own numbers, in Arabic, on their phone.

## 2. What Mizan does

It feels like texting a friend who knows about water. No forms, no dashboards first.

**First time (about 5 minutes)**
1. "What's your name? What's the farm called? What do you grow?"
2. **Bucket test.** Grab any bucket. Time how long the clean pipe takes to fill it, then the
   brine pipe. How many hours a day does the RO run?
3. Salt numbers for the well and the RO water. Most farms have a TDS pen, or the RO company has
   the numbers. The farmer can type ppm, µS/cm or mS/cm.
4. Optional: what the RO costs a day, where the well is, and where the brine pit is.

**What they get back**
- "You pump about **14,400 L a day**. **9,600 L** comes out clean. **4,800 L** goes to the pit."
- "For every 10 buckets of RO water you can add **1.5 buckets** of well water and it's still safe
  for date palms."
- "That keeps about **630 L a day** in your well. That's **228,500 L a year**, roughly
  **50 tankers**. About **AED 2,900 a year** back in your pocket."
- "Your brine pit is **460 m** from your well. The closer it is, the more salt comes back."
- Every time: *start with half the mix for two weeks, watch the palms, check with an ADAFSA
  adviser.*

**Every week (1 minute)**
- Redo the bucket test and the salt numbers.
- Mizan compares with week one:
  - Clean share dropped? "Pre-filters or membrane might need attention."
  - RO water saltier? "Membrane might be wearing out."
  - Well water saltier? "Your well got 15% saltier in 2 weeks." A chart shows the trend.

**Bir Watch: the shared well map**
- If the owner says yes, their well's salt number goes on an Al Dhafra map.
- The location is **rounded to about 1 km**, with no names. Dots are coloured by FAO salt bands.
- One farm's data helps one farm. Fifty farms' data shows where the aquifer is going bad.
  That's useful to every neighbour, and to EAD and ADAFSA.

**WhatsApp, where farm business already happens**
- One tap sends the weekly summary to the RO technician ("clean share dropped 67% → 60%, RO
  water saltier"), or sends the mix in plain words to the farm worker who runs the RO.
- A full **Mizan WhatsApp bot**: the same chat, buttons and all, inside WhatsApp. It's built on
  the official WhatsApp Cloud API and a free Cloudflare Worker, so there's no app to install.

**Languages:** English and Arabic (Gulf tone). Urdu and Hindi next, because a lot of farm
workers do the actual RO work. A native speaker needs to write those, not Google Translate.

## 3. Is this actually new? (prior-art note)

We looked. Here's what's closest and why Mizan is different:

| Thing | What it does | Why it's not Mizan |
|---|---|---|
| **Irriblend-DSW** (Spain) | Decision tool for blending desalinated sea water with other sources | Built for irrigation districts and engineers, not one farmer with one RO. No brine, no Arabic. |
| **EDDI** | Desalination unit and app concept | Hardware-first. Not about blending or groundwater. |
| **Murdoch University automated blending device** (thesis) | Sensor box that blends brackish and RO water | Needs hardware and money. Not a free phone tool. |
| **MARVI / MyWELL** (India) | Farmers log well water levels on a shared map | Water *levels*, not salt. No RO, no brine, India only. |
| **Cauvery Delta salinity maps** (India) | Citizen groundwater salinity mapping | Mapping only, no farm advice. Not Gulf. |
| RO supplier apps / IoT monitors | Remote monitoring of an RO plant | Paid hardware, made for the supplier. No crop-based blending, no groundwater angle. |

**What only Mizan does:** a free phone tool for **Gulf farm RO units** that (1) measures the
farm's own water and brine with just a bucket and a phone timer, (2) gives a crop-safe mix
that cuts groundwater pumping and brine, (3) tracks the well over time, and (4) builds a shared
salinity map, all in Arabic and in a chat style.

## 4. What's built already (MVP status)

It works, end to end:

- [x] Chat setup with bucket test, salt input in any unit, location by GPS or pasted Maps link
- [x] Daily flows, recovery and brine, with a crop-safe mix and savings in litres, tankers and AED
- [x] Weekly check-in with membrane and pre-filter warnings and a well trend chart
- [x] My farm page with cards and a chart
- [x] Well map (Leaflet + OpenStreetMap) with FAO colour bands
- [x] Optional shared map backend on a free Google Sheet (`sync/`)
- [x] English and Arabic, right-to-left, reads Arabic digits (٠١٢٣)
- [x] WhatsApp share buttons: summary for the RO technician, mix for the worker
- [x] WhatsApp bot (`bot/`): full chat in English and Arabic, location pins, buttons, signed
      webhooks, hashed phone numbers, "delete" wipes everything. Tested in Cloudflare's local
      runtime, and a terminal simulator (`node bot/simulate.mjs`)
- [x] 22 unit tests (`node --test tests/*.test.mjs`): maths plus bot
- [x] Free hosting on GitHub Pages (`.github/workflows/pages.yml`)
- [ ] Arabic checked by a native speaker
- [ ] Shared map switched on (needs your Google account, about 10 minutes, see `sync/README.md`)
- [ ] Bot connected to a real WhatsApp test number (needs your Meta and Cloudflare accounts,
      about 30 minutes, see `bot/README.md`)
- [x] Feedback from 2 people outside the team (`proof/TESTING.md`). Changes made because of it:
      a picture guide and stopwatch for the bucket test, a plain-words RO explainer, a weekly
      soil and plant check (stressed plants pause the mix), a "Why this mix is safe" card,
      a "Proof so far" count, and 10 FAO crops instead of 3
- [ ] Timed test with real farm numbers (RO technician or farm owner)

## 5. Finding people (we're starting from zero contacts, that's fine)

**Who we need:** two kinds of people.
1. **Farm or ezba owners or workers** in Al Dhafra (Liwa, Madinat Zayed, Ghayathi, Mirfa,
   Sila, Ruwais) who have an RO unit.
2. **RO technicians and companies.** This is the shortcut. One technician visits dozens of farms,
   knows the numbers by heart, and can tell us in five minutes if Mizan makes sense.

**Where to look**
- **Google Maps:** search "RO water treatment Madinat Zayed", "desalination Liwa",
  "محطة تحلية مزارع الظفرة". Small RO service shops list phone numbers and WhatsApp. Call or
  WhatsApp them. This is probably the fastest route.
- **LinkedIn:** search "ADAFSA", "Al Dhafra farm", "ICBA", "irrigation Abu Dhabi",
  "water treatment Al Dhafra". Researchers and agri-engineers do reply to students.
- **School:** ask teachers and classmates. Someone's family almost certainly has an ezba.
- **Instagram:** Liwa date farm accounts and Al Dhafra farm pages. DM them.
- **Family and friends:** one uncle with an ezba is worth more than 50 cold messages.

**Message templates** (short and human, not a pitch)

English:
> Hi [name], I'm a student working on a project for the Tatweer Hackathon about saving
> groundwater on Al Dhafra farms. I made a free app that helps farms with RO units see how much
> water and brine they produce and how much well water they could safely mix in. Could I ask
> you 3 quick questions, or could you try it for 5 minutes? It just needs a bucket and a phone.
> Thank you!

Arabic:
> السلام عليكم [الاسم]، أنا طالب/طالبة وأشتغل على مشروع لهاكاثون تطوير عن الحفاظ على المياه
> الجوفية في مزارع الظفرة. سويت تطبيق مجاني يساعد المزارع اللي عندها محطة تحلية (RO) تعرف كم
> ماي وكم رجيع تطلع، وكم ماي بئر تقدر تخلط بأمان. ممكن أسألك ٣ أسئلة سريعة، أو تجربه ٥ دقايق؟
> يحتاج بس سطل وتلفون. مشكور!

For RO technicians, add:
> You probably know these numbers better than anyone. I'd love to hear if my maths is right.

**Partnership proof (+10 bonus).** Any local Al Dhafra entity counts. A short email or letter
from a farm, an RO service company, a co-op or an ADAFSA centre saying "we tried / reviewed
Mizan and find it useful" is enough. Photos of the bucket test at a real farm also count. Ask
everyone who helps: *"Would you mind sending a two-line email saying you tried it?"*

## 6. Proof: Milestone 3 test (by 15 Dec)

Milestone 3 is pass or fail, with **at least 2 real people**.

**Plan A: real farms (best)**
At 1 or 2 farms with an RO unit:
1. The owner or worker does the setup in Mizan **on their own** while we watch and stay quiet.
2. We time it and write down where they got stuck.
3. We check the bucket test by hand with a second bucket. Mizan's numbers should be within ±10%.
4. Ask: "What is Mizan telling you to do?" They should be able to say it back in their own words.
5. Ask: "Would you use this every week? What would stop you?"
6. Photos of the bucket test (no faces unless they're happy with it) and their quote.

**Plan B: if no farm says yes in time**
- **2 RO technicians** review the maths and try the flow on their phone. Their opinion on the
  numbers is strong proof.
- **Home RO units:** lots of homes have an under-sink RO with a waste pipe. A family member can
  do the exact same bucket test at home. This proves people can use it, even though it's not a
  farm.

**Pass if:**
- 2 or more people finish setup without help in **under 10 minutes**
- Mizan's flows match the manual check within **±10%**
- They can explain the advice back correctly
- At least 1 says they would use it again

Write all of this down in `proof/` as notes, with names removed (the rules say remove names
before submitting) and consent asked first.

## 7. Timeline

| Date | What |
|---|---|
| **6 to 7 Dec** | Commit the code to our repo from **our own** GitHub accounts. Switch on GitHub Pages. Start outreach: 10 RO shops on Google Maps, 10 LinkedIn messages, ask at school and family. |
| **8 to 9 Dec** | Get the Arabic checked by a native speaker. Set up the shared map Google Sheet. Keep messaging. Book at least 2 test sessions. |
| **10 Dec** | **Check-in 2**: plan and first piece of work (text below). |
| **11 to 14 Dec** | Run the tests (Plan A or B). Fix whatever confused people. Ask for the partnership email. |
| **15 Dec** | **Milestone 3**: working core tested with 2+ people. Submit the proof notes. |
| **16 Dec** | Connect the WhatsApp bot to Meta's free test number (`bot/README.md`). Add the testers' numbers. |
| **16 to 17 Dec** | Record the demo video, including a farmer texting the bot in Arabic. Build the deck. |
| **18 Dec** | Write the prior-art note and AI tools list, then final checks. |
| **19 Dec** | **Final submission.** |

## 8. Check-in 2 text (10 Dec), ready to paste

> **Project:** Mizan, a free chat-style phone app for Al Dhafra farms with RO units.
>
> **Problem:** Abu Dhabi farms pump groundwater about 25 times faster than it refills, and
> around 1,200 farm RO units dump 25 to 40% of what they pump as brine, often near their own
> wells. Most owners don't know their own numbers, and many give date palms water far cleaner
> than they need.
>
> **What we built so far:** A working web app (English and Arabic). A 5-minute bucket test
> gives a farm its daily pumping, clean water and brine. Using FAO crop salt limits, it shows
> how much well water can be safely mixed back in, and how much groundwater, brine and money
> that saves. Weekly check-ins warn about a failing membrane and chart the well's salt. Bir
> Watch is an opt-in shared map of well salt across Al Dhafra (1 km rounded, no names). The
> maths has 10 unit tests.
>
> **Next:** Test it with at least 2 farm owners or RO technicians before 15 Dec, and get a
> local partner to confirm it's useful.

## 9. Demo video (3 min max)

| Time | Shot |
|---|---|
| 0:00 to 0:20 | A palm farm, an RO unit, the brine pipe running into a pit. Voice: "This farm pumps 14,000 litres a day. A third of it goes straight back into the sand, saltier than before." |
| 0:20 to 0:40 | The numbers: 71% groundwater, 25× faster than recharge, about 1,200 farm RO units. |
| 0:40 to 1:30 | Screen recording: the chat, the bucket test (show a real bucket and a phone timer), then the results. |
| 1:30 to 2:00 | Weekly check-in. The warning about the membrane, the well chart going up. |
| 2:00 to 2:20 | Bir Watch map. "One farm helps itself. Fifty farms show where the water is turning." |
| (fit in) | Phone screen: someone types "مرحبا" to Mizan on WhatsApp and the bot answers. Then the "Send to my RO technician" tap. |
| 2:20 to 2:45 | The real test: clips and quotes from the people who tried it. |
| 2:45 to 3:00 | "Free. Arabic. Just a bucket and a phone." The GitHub link. |

## 10. Deck (8 slides max)

1. **Mizan.** One photo of a brine pit next to a well. One line.
2. **The problem.** Three numbers, big: 71%, 25×, 1,200 units.
3. **What farmers don't know.** Their own flows and brine, and that palms don't need ultra-clean water.
4. **How Mizan works.** Bucket, chat, mix advice. Three phone screenshots, one of them the WhatsApp bot.
5. **Bir Watch.** The map and why shared data matters.
6. **Proof.** Who tested it, what happened, quotes, partner letter.
7. **Why it's new.** The prior-art table, shortened.
8. **What's next and how it lasts.** Free hosting, no servers to pay for, Urdu and Hindi,
   voice notes on the WhatsApp bot, weekly reminders, RO companies sharing it with their
   clients, data for EAD and ADAFSA.

## 11. How this scores

| Criterion | Weight | Our angle |
|---|---|---|
| Novelty | 25 | No free, Arabic, farm-level RO plus brine plus blending tool exists for the Gulf (section 3). |
| Proof | 30 | A working MVP plus 2+ real tests with measured pass criteria plus a partner email. **This is the biggest one, so outreach starts today.** |
| Impact | 25 | One farm: about 200,000+ L of groundwater a year. Across 1,200 units, the effect is region-sized. The map builds data no one has. |
| Sustainability | 20 | Costs AED 0 to run: GitHub Pages, a Google Sheet, and a free Cloudflare Worker for the WhatsApp bot (WhatsApp's 1,000 free replies a month per number). No hardware. RO companies could hand it to every client. |

## 12. Risks and how we handle them

| Risk | What we do |
|---|---|
| Bad advice hurts crops | Conservative FAO limits at 85%, cautious ppm conversion, rounded *down* to the nearest half bucket. Always "start with half, watch the plants, check with ADAFSA". Never claims to be an agronomist. |
| Farm has no TDS pen | They cost about AED 20 and most RO companies have one. Ask the technician. Later: a "don't know" path with a typical Al Dhafra value and a clear warning. |
| Mixing raises soil salt over time | Advice includes regular flushing and watching the soil. Mention it in the deck honestly. |
| Nobody replies in time | Plan B (technicians and home RO units). Start messaging today, not on the 12th. |
| Privacy | Everything stays on the phone. The map is opt-in, 1 km rounded, no names. Remove names from proof notes. |
| Arabic sounds off | A native speaker reviews it before testing. |

## 13. Rules checklist

- [ ] **Every commit from a registered team member.** Claude didn't commit anything. Commit
      this code from your own GitHub account.
- [ ] Repo is public (open source), in English.
- [ ] Consent before collecting anything. Names removed from proof notes.
- [ ] `ai-tools.md`: list Claude (Anthropic) for brainstorming, research, code and writing.
      Be honest about it. Judges care that you understand the code, so read through `calc.js`
      and be ready to explain the bucket maths.
- [ ] Prior-art note (section 3 is the base).
- [ ] Demo video ≤ 3 min, deck ≤ 8 slides.
- [ ] Partnership proof from an Al Dhafra entity.

## 14. Sources

- Gulf Today, "Groundwater meets 71 per cent of Abu Dhabi's total water needs" (5 Aug 2025):
  https://www.gulftoday.ae/news/2025/08/05/groundwater-meets-71-per-cent-of-abu-dhabis-total-water-needs
- The National, "Abu Dhabi's farmers face curbs on water use":
  https://www.thenationalnews.com/uae/environment/abu-dhabi-s-farmers-face-curbs-on-water-use-1.656585
- The National, "Environment Agency announces Abu Dhabi groundwater savings goals":
  https://www.thenationalnews.com/uae/environment/environment-agency-announces-abu-dhabi-groundwater-savings-goals-1.116217
- Gulf News, "Low recharge of groundwater raises concerns on water resources in Abu Dhabi":
  https://gulfnews.com/uae/environment/low-recharge-of-groundwater-raises-concerns-on-water-resources-in-abu-dhabi-1.1214091
- Gulf News, "Groundwater depletion harms date farms":
  https://gulfnews.com/uae/environment/groundwater-depletion-harms-date-farms-1.1366331
- About 1,200 farm RO units (ICBA, quoted in The National, Feb 2017):
  https://www.pressreader.com/uae/the-national-news/20170203/281505045950511
  *(Double-check this one before putting it on a slide.)*
- Farm brine and aquifers: "A numerical modelling approach to investigate the fate of brine
  reject of farm scale desalination plants on groundwater aquifers in arid environments":
  https://www.researchgate.net/publication/378253026
- UAEU, "Impact of land disposal of reject brine from desalination plants on soil":
  https://research.uaeu.ac.ae/en/publications/impact-of-land-disposal-of-reject-brine-from-desalination-plants-/
- "Brine Management in Reverse Osmosis Desalination: A UAE Perspective":
  https://www.researchgate.net/publication/342225566
- "Brine disposal from reverse osmosis desalination plants in Oman and United Arab Emirates":
  https://www.researchgate.net/publication/222054407
- EAD Marine Water Quality annual report 2024:
  https://www.ead.gov.ae/-/media/Project/EAD/EAD/Documents/KnowledgeHub/Resources-and-Materials/MWQ-ANNUAL-REPORT-2024-EN.pdf
- FAO Irrigation and Drainage Paper 29 Rev. 1, *Water quality for agriculture* (Ayers & Westcot),
  Tables 1 and 4: https://www.fao.org/4/t0234e/t0234e00.htm
- Prior art: Murdoch University, "An automated blending device for brackish water":
  https://researchportal.murdoch.edu.au/esploro/outputs/graduate/An-automated-blending-device-for-brackish/991005540401907891
- Prior art: EDDI pitch: https://papermashea.github.io/smi/img/eddi/EDDI_pitch.pdf
- Prior art: MARVI app: https://www.westernsydney.edu.au/newscentre/news_centre/story_archive/2019/marvi_app
- Prior art: citizen groundwater monitoring in India:
  https://eos.org/articles/satellite-and-on-the-ground-data-help-monitor-groundwater-in-india
