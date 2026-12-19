# Mizan: testing record

Live app: https://akshaayyanand-web.github.io/tatweer-hackathon/app/

Two people outside our team gave feedback. They are described by role only, and both agreed
to their answers being written down without their names. Neither runs an RO unit, so they used
Mizan's example farm: a **simulation** with typical values and a real location near Liwa.

| | Tester 1 | Tester 2 |
|---|---|---|
| Role | School security guard who also waters and looks after the school garden (UAE) | Lawyer who owns farms in India that use borewells (groundwater) |
| How | Conversation, then used the app, then feedback | Conversation, then used the app, then feedback |
| Did they use the app themselves? | Yes, with me guiding them through the steps | Yes, with me guiding them through the steps |

Note: the first conversations were not recorded at the time. The answers below were written
down afterwards from memory, so they are paraphrased, not exact quotes.

## Round 1: the problem (before seeing the app)

**Tester 1 (garden):**
- Waters the school plants almost every day in summer, using the school's water supply.
- Has seen **white patches on dry soil**.
- Thinks fresh water is expensive and not always easy to get for farmers.
- Has seen water-filtering machines but **doesn't know how they work**.
- Thinks people "just use the water they think is best" rather than measuring.
- A phone tool would help "if it's easy to understand and **available in Arabic**".

**Tester 2 (farms in India):**
- Farms run on borewells. Water shortages in summer, and **sometimes the water turns salty**.
- Checks water with "basic testing or advice from local people".
- "Many farmers don't properly measure how much water they use."
- Would mix groundwater with filtered water **"provided someone could confirm the mixture
  wouldn't damage the crops"**.
- Biggest barrier: **trust**. "Farmers would need proof that the recommendations actually work."

## Round 2: after seeing Mizan

**Tester 1 (garden):**
- It's a good idea and could help farmers save water, especially in the UAE.
- Looks simple. **WhatsApp is especially useful** because people already know it.
- Confusing: **"I would need someone to explain how to do the bucket test the first time."**
- Most useful: seeing **how much water is being wasted**.
- Would try it if it saves water and money.
- Would add: **pictures or videos showing how to test the water and use the machine**.

**Tester 2 (farms in India):**
- Interesting: most farmers don't track how much water they waste.
- Useful for borewell farms: **tracking water quality over time** helps decisions.
- Would trust the mix **if it's based on proper testing**. Doesn't want to risk the crops.
- Most interesting: **the weekly salinity tracking**.
- Would pay if it really saves money on water and electricity, but would **test it on one farm first**.
- Would improve: **support for more crops**, since crops tolerate different amounts of salt.
- Would recommend it **if we can show real savings and proof the advice works**.

## What we learned, and what we changed

| What we heard | What we changed in Mizan |
|---|---|
| The bucket test needs explaining the first time; pictures would help (T1) | A **picture guide** to the bucket test shows automatically the first time, with a "Show me how" button after that. On WhatsApp the bot sends it as a picture. |
| Nobody wants a separate timer (follows from T1) | A **built-in stopwatch**: tap Start when the water hits the bucket, Stop when it's full, and the seconds fill in by themselves. |
| Doesn't know how the filter machines work (T1) | One plain-words message explains the RO before the bucket test: clean water to the tank, salty brine to the pit. |
| White patches on dry soil (T1) | A **weekly soil and plant check**. "White crust" gives advice: a deep RO-only watering to wash salt below the roots, and use half the mix. "Plants stressed" **pauses the mix** and sends them to an adviser. |
| Trust: needs proof the advice is safe (T2) | A **"Why this mix is safe"** card shows the FAO limit for the crop, Mizan's lower safety target, and the maths. A **"Proof so far"** card counts the weeks the plants looked fine. |
| Different crops tolerate different salt (T2) | **10 crops** instead of 3, each with its official FAO Paper 29 (Table 4) limit: date palm, alfalfa, Bermuda grass, forage barley, sorghum, tomato, cucumber, zucchini, pepper, orange. |
| Would test on one farm first (T2) | Already built in: "start with half the mix for two weeks". |
| Arabic and WhatsApp matter (T1) | Confirms the direction. Next: a native speaker checks the Arabic. |
| Salty borewells in India too (T2) | The same problem exists outside the UAE. Possible later: Hindi, Indian crops and units. |

## Against our pass criteria

- Finish setup alone in under 10 minutes: **not met yet**. Both were guided, and the guard said he'd
  need the bucket test explained the first time. The picture guide and stopwatch are our fix;
  the next round tests whether people manage without help.
- Real bucket test within ±10%: **not possible**; neither tester has an RO unit, so both used the example farm
- At least 1 would use it again: **yes**. Tester 1 would try it; Tester 2 would test it on one farm.

## Next round

Send both testers the new version and ask them to try the bucket-test guide and the stopwatch.
Then do a timed test with an RO technician or a farm owner using real numbers.

## The gel (December)

The gel was tested separately, by a **school chemistry teacher** and the **same security guard**.
Each made our first recipe at home. Full notes: [`experiments/hydrogel/`](../experiments/hydrogel/README.md).

| What they found | What we changed |
|---|---|
| Both got a thick liquid, not beads | Fixed the recipe (rest the alginate, drip the mix into the bath). The app's batch fixer now explains the likely cause and makes the next batch stronger |
| Teacher: "change the amounts and watch what happens" | The app lets you pick the alginate (1.5 to 3%) and the bath (1 or 2%), and logs every batch with its result |
| Both: test it with salty water | Built the salt test: weigh the beads, soak them in RO water and in well water, and compare |
| Guard: couldn't tell if the soil held more water without a side-by-side comparison | Built the pot test: sand alone against sand + gel, with a 5-minute timer and an optional next-day weighing |

**Second try:** the chemistry teacher made the gel again, and this time it formed beads. We have
not measured how much water the beads hold yet; that is the next step.

Results from the salt test and pot test will be added here once they are done. If it makes little or no
difference, we'll write that too.

## Al Mohandas Agricultural Materials Co. (December)

We showed Mizan Gel and the app to a representative of **Al Mohandas Agricultural Materials
Co.**, an agricultural materials shop in Al Dhafra that sells to farmers. The shop agreed to
be named here; the representative is not named. They saw a demo; they did not use the app themselves. Their
answers, as written down at the interview:

| Question | Their answer |
|---|---|
| Do farmers in this area face problems with water wastage? | Yes. Water management is an important issue, especially because sandy soil does not retain water for long. |
| What do you think about making hydrogel from date palm waste? | An interesting idea, because date palm waste is easily available in this region and could be put to good use. |
| Would farmers be interested in using these beads? | Possibly, especially if they are affordable and can help reduce the amount of irrigation water needed. |
| What concerns would farmers have? | How long the beads last, whether they work with salty groundwater, and whether they affect plant growth. |
| What improvements would you suggest? | Test the beads with different types of soil and water, and show farmers the results before recommending wider use. |

| What they raised | What we did |
|---|---|
| Do the beads work with salty groundwater? | This is what the app's salt test measures, with the farm's own RO water and well water |
| How long do the beads last? | Added a bead-life test to the gel plan: the same beads, weighed every week (Test 4) |
| Do they affect plant growth? | Added a plant test: the same seedlings in sand and in sand + gel (Test 5) |
| Test different soils and water | The pot test will be run with more than one soil, and with RO water and well water |
| Show farmers the results first | No claims about the gel until these results are in. We will share them with Al Mohandas first |

