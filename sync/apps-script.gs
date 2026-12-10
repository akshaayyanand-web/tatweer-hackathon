// Bir Watch shared well map: a tiny free backend on Google Sheets.
// Paste this into Extensions > Apps Script of an empty Google Sheet, then deploy it
// as a web app (steps in sync/README.md).
//
// It only ever stores four things per reading: rough latitude, rough longitude
// (rounded to about 1 km), the well's salt in dS/m, and the date. No names, no phones.

const SHEET_NAME = 'wells';
const MAX_ROWS_RETURNED = 2000;

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sh = book.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = book.insertSheet(SHEET_NAME);
    sh.appendRow(['lat', 'lon', 'wellDsm', 'date', 'received']);
  }
  return sh;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// Keep junk out: only numbers inside the UAE box, a sane salt value, a real date.
function clean_(body) {
  const lat = Math.round(Number(body.lat) * 100) / 100;
  const lon = Math.round(Number(body.lon) * 100) / 100;
  const wellDsm = Math.round(Number(body.wellDsm) * 100) / 100;
  const date = String(body.date || '').slice(0, 10);
  if (!(lat > 22 && lat < 26.5 && lon > 51 && lon < 56.5)) return null;
  if (!(wellDsm > 0 && wellDsm < 80)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return { lat, lon, wellDsm, date };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const row = clean_(JSON.parse(e.postData.contents));
    if (!row) return json_({ ok: false });
    sheet_().appendRow([row.lat, row.lon, row.wellDsm, row.date, new Date()]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const values = sheet_().getDataRange().getValues().slice(1);
  const rows = values.slice(-MAX_ROWS_RETURNED).map(r => ({
    lat: Number(r[0]),
    lon: Number(r[1]),
    wellDsm: Number(r[2]),
    date: r[3] instanceof Date ? Utilities.formatDate(r[3], 'Asia/Dubai', 'yyyy-MM-dd') : String(r[3])
  }));
  return json_(rows);
}
