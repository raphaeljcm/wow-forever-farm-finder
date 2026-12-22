// Runs every hour on GitHub: fetches both auction houses, adds them to the
// saved history and looks up the names of new items.
import { fetchHouse, fetchItem } from '../src/lib/blizzard.ts';
import { blizzard, houses } from '../src/lib/config.ts';
import {
  addSnapshot,
  createState,
  getItemsToLookUp,
  loadState,
  saveState,
} from '../src/lib/state.ts';

const PARALLEL_LOOKUPS = 8;

if (!blizzard.clientId || !blizzard.clientSecret) {
  console.error(
    'Missing BLIZZARD_CLIENT_ID or BLIZZARD_CLIENT_SECRET. On GitHub, add them under Settings > Secrets and variables > Actions. Locally, copy .env.example to .env.',
  );
  process.exit(1);
}

let state = loadState();
if (state.demo) state = createState();

let failures = 0;
for (const house of houses) {
  try {
    const snapshot = await fetchHouse(house.id, state.houses[house.id]?.ts);
    if (snapshot && addSnapshot(state, house.id, snapshot)) {
      const published = new Date(snapshot.ts).toISOString();
      console.log(
        `${house.name}: ${snapshot.auctions.length} listings from ${published}`,
      );
    } else {
      console.log(`${house.name}: nothing new yet`);
    }
  } catch (error) {
    failures++;
    console.error(`${house.name}: ${(error as Error).message}`);
  }
}

const queue = getItemsToLookUp(state);
const total = queue.length;
let missed = 0;

async function lookUpItems() {
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    try {
      state.items[id] = { ...(await fetchItem(id)), checked: Date.now() };
    } catch {
      missed++; // Tried again on the next run.
    }
  }
}

await Promise.all(Array.from({ length: PARALLEL_LOOKUPS }, lookUpItems));
if (total > 0) console.log(`Looked up ${total - missed} of ${total} items`);

saveState(state);

// Failing the run makes GitHub send an email.
if (failures === houses.length) process.exit(1);
