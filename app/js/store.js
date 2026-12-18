// Mizan remembers the farm on the phone itself (localStorage). Nothing leaves the phone
// unless the owner says yes to the shared well map.

const KEY = 'mizan-v1';

// gel: the gel lab's batches, salt tests and pot tests.
const empty = () => ({ lang: 'en', profile: null, readings: [], gel: { batches: [], swells: [], pots: [] } });

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') {
      const s = { ...empty(), ...saved };
      s.gel = { ...empty().gel, ...(saved.gel || {}) };
      return s;
    }
  } catch (e) { /* broken or missing data: start fresh */ }
  return empty();
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

// Starting the farm over keeps the gel lab results: they are experiments, not farm settings.
export function clearFarm(state) {
  const fresh = { ...empty(), lang: state.lang, gel: state.gel };
  save(fresh);
  return fresh;
}
