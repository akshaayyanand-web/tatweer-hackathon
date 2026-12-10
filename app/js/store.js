// Mizan remembers the farm on the phone itself (localStorage). Nothing leaves the phone
// unless the owner says yes to the shared well map.

const KEY = 'mizan-v1';

const EMPTY = { lang: 'en', profile: null, readings: [] };

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') return { ...EMPTY, ...saved };
  } catch (e) { /* broken or missing data: start fresh */ }
  return { ...EMPTY };
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearFarm(state) {
  const fresh = { ...EMPTY, lang: state.lang };
  save(fresh);
  return fresh;
}
