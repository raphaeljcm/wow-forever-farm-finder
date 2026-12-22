// Runs every hour on GitHub: fetch both houses, add them to the saved history, name new items.
import { config } from './lib/config.js';
import { fetchHouse, fetchItem } from './lib/blizzard.js';
import { loadState, saveState, addSnapshot, itemsToLookUp, emptyState } from './lib/state.js';

if (!config.clientId || !config.clientSecret) {
  console.error('Missing BLIZZARD_CLIENT_ID or BLIZZARD_CLIENT_SECRET. On GitHub: Settings > Secrets and variables > Actions.');
  process.exit(1);
}
let state = loadState(config.stateFile);
if (state.demo) state = emptyState();
let failed = 0;
for (const h of config.houses) {
  try {
    const snap = await fetchHouse(h.id, state.houses[h.id]?.ts);
    console.log(snap && addSnapshot(state, h.id, snap) ? `${h.name}: ${snap.auctions.length} listings from ${new Date(snap.ts).toISOString()}` : `${h.name}: nothing new yet`);
  } catch (e) { failed++; console.error(`${h.name}: ${e.message}`); }
}
const ids = itemsToLookUp(state), total = ids.length;
let missed = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let id; (id = ids.pop()) !== undefined;) {
    try { state.items[id] = { ...await fetchItem(id), checked: Date.now() }; } catch { missed++; }
  }
}));
if (total) console.log(`Looked up ${total - missed} of ${total} items`);
saveState(config.stateFile, state);
if (failed === config.houses.length) process.exit(1); // GitHub emails you when a run fails
