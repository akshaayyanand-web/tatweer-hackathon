// Talks to the shared well map (a Google Sheet behind a Google Apps Script web app).
import { COMMUNITY_URL } from './config.js';
import { roughLocation } from './calc.js';

export const communityOn = () => Boolean(COMMUNITY_URL);

// Only the salt number, the date and a rough location (about 1 km) are ever sent.
export async function shareReading({ well, wellDsm, date }) {
  if (!communityOn() || !well) return false;
  const spot = roughLocation(well);
  try {
    // text/plain avoids a CORS preflight, which Apps Script does not answer.
    await fetch(COMMUNITY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ lat: spot.lat, lon: spot.lon, wellDsm: Math.round(wellDsm * 100) / 100, date })
    });
    return true;
  } catch (e) {
    return false;
  }
}

export async function fetchWells() {
  if (!communityOn()) return [];
  try {
    const res = await fetch(COMMUNITY_URL);
    const rows = await res.json();
    return Array.isArray(rows)
      ? rows.filter(r => Number.isFinite(r.lat) && Number.isFinite(r.lon) && Number.isFinite(r.wellDsm))
      : [];
  } catch (e) {
    return [];
  }
}
