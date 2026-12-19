# Working MVP

**Live app:** https://akshaayyanand-web.github.io/tatweer-hackathon/app/
Works in any phone or computer browser, in English and Arabic. Free, no sign-up, nothing to install.

**Demo video (2 min):** https://youtu.be/Y4H6Jy8UvPA

## What you can try in the app

1. In **Chat**, set up the example farm: bucket 10 L, clean pipe 30 s, brine pipe 60 s,
   RO runs 8 h a day, well water 6000 ppm, RO water 300 ppm, well location `23.12, 53.77`.
   Mizan shows the litres pumped, cleaned and dumped each day, and how much well water can be
   safely mixed back in for the crop.
2. Open the **Gel lab** tab:
   - **Make a batch:** a recipe scaled to 100 ml, 500 ml or 1 L, a 20-minute timer, and a fix
     for batches that fail ("Runny, no beads" gives a stronger next recipe).
   - **Salt test:** e.g. RO water 10 g → 15 g, well water 10 g → 12 g. Shows how much the farm's
     own salt cuts what the gel takes up.
   - **Pot test:** e.g. poured 100 ml, drained 62 ml from sand and 41 ml from sand + gel.
   - **Gel and water plan:** soak the gel in RO water, and how much well water can be mixed in
     without passing the crop's or the gel's salt limit.
3. Tap **Share on WhatsApp** to see the message a farmer would send.

The numbers above are example data. What is live and what is sample data is listed in
[`JUDGES.md`](JUDGES.md).

## Where the code is

| Part | Folder |
|---|---|
| The app | [`app/`](app/) |
| Tests (`node --test tests/*.test.mjs`) | [`tests/`](tests/) |
| WhatsApp bot (code complete, not connected to live WhatsApp) | [`bot/`](bot/) |
| The gel recipe and test plan | [`experiments/hydrogel/`](experiments/hydrogel/README.md) |
| The video's source (Remotion) | [`video/`](video/) |

To run the app on your own machine: `cd app && python3 -m http.server 8000`, then open
http://localhost:8000.
