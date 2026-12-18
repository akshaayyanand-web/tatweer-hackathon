// Mizan's maths. Plain functions, no screen code, so they can be tested on their own.
//
// Salt units
// Most farm salt pens show TDS in ppm. Pens convert electrical conductivity (EC) to ppm
// with a factor between 0.5 and 0.7, so the same water can read differently on
// different pens. We convert ppm back to EC with 500 ppm per dS/m. That makes Mizan
// treat the water as a little saltier than it might be, which is the safe direction:
// it suggests less mixing, never more.
export const PPM_PER_DSM = 500;

// Highest irrigation-water salt (ECw, dS/m) each crop takes with no yield loss.
// Source: FAO Irrigation and Drainage Paper 29 (Ayers & Westcot), Table 4.
// ECw (dS/m) at 100% yield, from FAO Irrigation and Drainage Paper 29, Table 4.
// https://www.fao.org/4/t0234e/T0234E03.htm
export const CROPS = {
  dates: { ecw: 2.7 },
  alfalfa: { ecw: 1.3 },
  bermuda: { ecw: 4.6 },    // Bermuda grass (average of varieties)
  barley: { ecw: 4.0 },     // barley grown for forage
  sorghum: { ecw: 4.5 },
  tomato: { ecw: 1.7 },
  cucumber: { ecw: 1.7 },
  zucchini: { ecw: 3.1 },
  pepper: { ecw: 1.0 },
  orange: { ecw: 1.1 },
  vegetables: { ecw: 1.7 }  // older farms saved before the crop list grew (tomato and cucumber)
};

// The order crops are offered in. "vegetables" stays only for farms saved earlier.
export const CROP_CHOICES = ['dates', 'alfalfa', 'bermuda', 'barley', 'sorghum', 'tomato', 'cucumber', 'zucchini', 'pepper', 'orange'];

// We aim 15% below the FAO limit, to leave room for meter error and hot summers.
export const SAFETY = 0.85;

// One small water tanker = 1,000 imperial gallons.
export const TANKER_L = 4546;

export function toDsm(value, unit) {
  const v = Number(value);
  if (!Number.isFinite(v) || v < 0) return NaN;
  switch (unit) {
    case 'ppm': return v / PPM_PER_DSM;
    case 'uS': return v / 1000;
    case 'mS': return v; // mS/cm and dS/m are the same number
    default: return NaN;
  }
}

export function fromDsm(dsm, unit) {
  switch (unit) {
    case 'ppm': return dsm * PPM_PER_DSM;
    case 'uS': return dsm * 1000;
    case 'mS': return dsm;
    default: return NaN;
  }
}

// Bucket test: how long the clean pipe and the brine pipe each take to fill the same bucket.
export function flows({ bucketL, cleanSec, brineSec, hours }) {
  if (![bucketL, cleanSec, brineSec, hours].every(n => Number.isFinite(n) && n > 0)) {
    throw new Error('All bucket test numbers must be above zero');
  }
  const cleanLpm = (bucketL / cleanSec) * 60;
  const brineLpm = (bucketL / brineSec) * 60;
  const pumpedLpm = cleanLpm + brineLpm;
  const minutes = hours * 60;
  return {
    cleanLpm,
    brineLpm,
    pumpedLpm,
    recovery: cleanLpm / pumpedLpm, // share of pumped water that comes out clean
    cleanPerDay: cleanLpm * minutes,
    brinePerDay: brineLpm * minutes,
    pumpedPerDay: pumpedLpm * minutes
  };
}

// How much raw well water can go into the RO water before it gets too salty for the crop.
// Advice is given as "buckets of well water for every 10 buckets of RO water",
// always rounded DOWN to the nearest half bucket.
// `target` can only be passed lower than the crop's own target (the gel lab does this).
export function mixAdvice({ wellDsm, roDsm, crop, target: lower }) {
  const cropInfo = CROPS[crop];
  if (!cropInfo) throw new Error('Unknown crop');
  const target = Math.min(cropInfo.ecw * SAFETY, lower ?? Infinity);

  if (wellDsm <= target) return { status: 'well-ok', share: 1, target };
  if (roDsm >= target) return { status: 'ro-too-salty', share: 0, target };

  const maxShare = (target - roDsm) / (wellDsm - roDsm);
  const bucketsPer10 = Math.floor((maxShare / (1 - maxShare)) * 10 * 2) / 2;
  if (bucketsPer10 < 0.5) return { status: 'no-room', share: 0, target };

  const share = bucketsPer10 / (10 + bucketsPer10);
  return {
    status: 'mix',
    share,
    bucketsPer10,
    target,
    mixDsm: share * wellDsm + (1 - share) * roDsm
  };
}

// What mixing saves. The farm still gets the same amount of water; the RO just makes less of it.
export function savings({ flow, share, hours, costPerDay }) {
  if (!share || share <= 0) {
    return { litresPerDay: 0, litresPerYear: 0, tankersPerYear: 0, hoursPerDay: 0, aedPerDay: null, aedPerYear: null };
  }
  const litresPerDay = flow.cleanPerDay * share * (1 / flow.recovery - 1);
  const hasCost = Number.isFinite(costPerDay) && costPerDay > 0;
  return {
    litresPerDay,
    litresPerYear: litresPerDay * 365,
    tankersPerYear: (litresPerDay * 365) / TANKER_L,
    hoursPerDay: hours * share,
    aedPerDay: hasCost ? costPerDay * share : null,
    aedPerYear: hasCost ? costPerDay * share * 365 : null
  };
}

// Is the RO unit doing worse than on the first day?
export function roHealth(first, now) {
  const recoveryDrop = (first.recovery - now.recovery) / first.recovery;
  const roSaltRise = first.roDsm > 0 ? (now.roDsm - first.roDsm) / first.roDsm : 0;
  const flags = [];
  if (recoveryDrop >= 0.10) flags.push('recovery-drop');
  if (roSaltRise >= 0.25) flags.push('ro-salt-rise');
  return { recoveryDrop, roSaltRise, flags };
}

// Bir Watch: is the well getting saltier?
export function wellTrend(readings) {
  const list = [...readings]
    .filter(r => Number.isFinite(r.wellDsm) && r.date)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  if (list.length < 2) return { enough: false, count: list.length };
  const first = list[0];
  const last = list[list.length - 1];
  const days = Math.max(1, (new Date(last.date) - new Date(first.date)) / 86400000);
  const change = (last.wellDsm - first.wellDsm) / first.wellDsm;
  return {
    enough: true,
    count: list.length,
    days,
    change,
    perMonth: change / (days / 30),
    alert: change >= 0.10 && days >= 7
  };
}

// FAO-29 Table 1 sets three bands for irrigation water (under 0.7, 0.7 to 3, over 3 dS/m).
// We split the top band at 8 so the map shows the difference between "salty" and "very salty".
export function saltBand(dsm) {
  if (dsm < 0.7) return 'fresh';
  if (dsm <= 3) return 'care';
  if (dsm <= 8) return 'salty';
  return 'very-salty';
}

// Straight-line distance between two map points, in metres.
export function distanceM(a, b) {
  const R = 6371000;
  const rad = d => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Round a location to about 1 km before it is shared, so no one can find the exact farm.
export function roughLocation({ lat, lon }) {
  return { lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100 };
}

// Read "23.12, 53.77" or a Google Maps link and return { lat, lon }.
export function parseLocation(text) {
  if (!text) return null;
  const s = String(text);
  const patterns = [
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m) {
      const lat = Number(m[1]);
      const lon = Number(m[2]);
      if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { lat, lon };
    }
  }
  return null;
}
