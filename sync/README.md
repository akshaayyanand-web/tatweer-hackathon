# Switching on the shared well map

Mizan works without this. Without it, the Well map tab only shows your own well.
With it, every farm that says "yes, share" adds one dot to a map everyone can see.

It's free. It runs on a Google Sheet you own.

## Setup (about 10 minutes)

1. Make a new, empty Google Sheet. Call it something like `Bir Watch wells`.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete what's there and paste in everything from `apps-script.gs`. Save.
4. Click **Deploy → New deployment**. Pick type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy** and allow the permissions it asks for (it only needs this one sheet).
6. Copy the web app URL. It looks like `https://script.google.com/macros/s/AKfy.../exec`.
7. Open `app/js/config.js` and paste it in:

   ```js
   export const COMMUNITY_URL = 'https://script.google.com/macros/s/AKfy.../exec';
   ```

8. Open the URL in your browser. You should see `[]` (no wells yet). That means it works.

## What gets stored

One row per shared reading:

| lat | lon | wellDsm | date | received |
|---|---|---|---|---|
| 23.12 | 53.78 | 12 | 2026-12-06 | (time it arrived) |

- The location is rounded to 2 decimals, which is about 1 km. That's enough to see which
  areas are getting saltier, but nobody can find a farm from it.
- No names, farm names, phone numbers or exact spots ever leave the phone.
- The script drops anything outside the UAE or with a weird salt number.

## If you change the script later

Use **Deploy → Manage deployments → Edit → New version**. That keeps the URL the same.
If you make a *new* deployment instead, you get a new URL and have to paste it into
`config.js` again.
