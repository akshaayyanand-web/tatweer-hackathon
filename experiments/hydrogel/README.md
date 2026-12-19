# Mizan Gel: lab notes

**Status: prototype, being tested.** Mizan Gel is our main product. The Mizan app's **Gel lab**
tab is built around these notes: it scales this recipe, fixes failed batches, and runs the salt
test and pot test below with built-in timers.

## The idea

Al Dhafra's sand drains fast, so a lot of irrigation water runs straight past the roots.
A hydrogel in the root zone soaks up water and gives it back slowly as the sand dries.
Date palm fronds are a waste product on almost every Al Dhafra farm, so we tried making a
gel from them with cheap, food-safe ingredients anyone could buy.

## This is not a new idea, and we know it

- Hydrogel crystals (potassium polyacrylate, a plastic) are already sold in the UAE for planting pits.
- Abu Dhabi's Technology Innovation Institute (TII) is trialling plant-based hydrogels with
  Gracia at Al Bahia farms.
- Researchers, including at Zayed University and Qatar University, have made hydrogels from date
  palm waste. One published study made one from date palm leaf cellulose with sodium alginate,
  close to our recipe, and tested it on tomatoes.

What we wanted to find out for ourselves: **can a farmer make a simple version at home, and does
it still work with Al Dhafra's salty water?** Hydrogels hold less water when the water is salty,
and most well water here is salty. That's the same salt problem Mizan measures.

## Recipe

| Ingredient | Amount |
|---|---|
| Dried date palm leaves, blended to a fine powder and sieved | 1 g |
| Sodium alginate (food grade, sold for cooking) | 2 g |
| Plain or RO water, **not salty** | 100 ml for the gel mix |
| Calcium chloride (food grade) | 5 g in 500 ml water (the setting bath) |

1. Whisk or blend the sodium alginate into 100 ml water. **Let it rest 1–2 hours** so it fully
   dissolves and the bubbles go. It should be thick like honey.
2. Stir in the palm powder.
3. **Drip** the mix into the calcium bath with a syringe or spoon. Don't pour the calcium into
   the mix. Beads form straight away.
4. Leave them 15–20 minutes to firm up, then rinse in plain water.

Safety: gloves on. Calcium chloride gets warm when it dissolves and stings the eyes. Nothing here
is for eating. We did not use lye (sodium hydroxide) or any lab chemicals.

## Round 1: what happened

Two people outside our team made the mixture at home following our first instructions. Notes
were written down afterwards and are paraphrased.

**School chemistry teacher**
- Thought reusing date palm waste to help soil hold water was a creative idea.
- Result: **a thick, liquid-like mixture, not solid gel beads.** Getting the right consistency was hard.
- Advice: change the amounts of sodium alginate and calcium chloride and watch what happens,
  and **test it with salty water**.
- Thinks it has potential, but needs more experiments on consistency and on holding water in soil.

**School security guard (looks after the school garden)**
- Liked that it uses simple materials and date palm waste.
- Result: **thick and liquid-like, no beads**, but it could be mixed into soil.
- The soil seemed to hold some moisture, but **he couldn't tell if it made a real difference**
  without comparing over several days.
- Suggested: make it thicker, try different soils, and test it with salty water.

**Second try:** the chemistry teacher made it again, and **this time it formed beads.** Water-holding
has not been measured yet.

**What we learned:** the first recipe didn't make a gel. Our best guesses why:
- The alginate wasn't fully dissolved (it needs time to rest).
- The calcium was too weak, or was stirred into the mix instead of the mix being dripped into the calcium.
- Too much palm powder, or salty tap water, can stop it setting.

We also had no fair comparison. Both testers asked for the same two things: a side-by-side test,
and a salt-water test. Round 2 does both.

## Round 2: fixed recipe and a fair test

**Test 1: drainage (10 minutes).** Two cups with holes, a tissue in the bottom, 200 g of dry sand
each. Cup B gets the gel mixed in. Slowly pour 100 ml water into each, and measure how much
drains out in 5 minutes. Water held = 100 ml minus what drained.

**Test 2: overnight.** Weigh both cups after draining, and again 24 hours later in the same spot.

**Test 3: salt.** 10 beads in plain water and 10 in salty water (6 g table salt per litre, about
6,000 ppm, like a salty Al Dhafra well) for 30 minutes. Compare size and firmness.

| | Sand only | Sand + gel |
|---|---|---|
| Did beads form? | n/a | |
| Water held after pouring 100 ml (ml) | | |
| Weight lost overnight (g) | | |

| Salt test | Plain water | Salty water (6 g/L) |
|---|---|---|
| Beads after 30 minutes | | |

Added after Al Mohandas Agricultural Materials Co., a shop in Al Dhafra, told us what farmers will ask
(see [`proof/TESTING.md`](../../proof/TESTING.md)):

**Test 4: bead life.** Keep 20 g of beads in damp sand. Once a week, take them out, pat dry and
weigh them, then check if they still swell in water. Write down the week they stop working.

**Test 5: plants.** Two pots of the same seedlings, one in sand and one in sand + gel, watered the
same. Compare height and leaf colour after two weeks.

The pot test (Tests 1 and 2) should also be repeated in more than one soil, with RO water and with
well water.

**Result:** (fill in from the real test, including if it made little or no difference)

## How the app uses this (built on 18 Dec)

- **Make a batch:** scales this recipe, and changes the next batch's alginate and calcium
  depending on how the last one came out. "Runny, no beads", what both testers got, makes the
  bath stronger first, then the alginate.
- **Salt test:** the same idea as Test 3, but weighed. It soaks beads in RO water and in well
  water, and compares how much water they take up. The salts come from the farm's own Mizan
  readings.
- **Pot test:** Tests 1 and 2, with a 5-minute timer.
- **Gel and water plan:** soak the gel in RO water, and cut the well-water mix further if the
  salt test shows the gel failing before the crop's salt limit.

The weighed salt test in the app: weigh 20 g or more of beads, soak for 1 hour, pat dry, weigh
again. Do it with RO water and with well water (or 6 g table salt per litre if you have no well).
