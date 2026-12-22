// Turns the saved state into plain files in dist/. One page per auction house, already filled in.
import { mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { config } from './lib/config.js';
import { loadState, houseTable } from './lib/state.js';
import { defaults, pick, headHTML, catsHTML, rowsHTML, countText, notesHTML } from './site/view.js';
const state = loadState(config.stateFile);
const out = new URL('dist/', import.meta.url), src = new URL('site/', import.meta.url);
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (const f of ['style.css', 'view.js', 'app.js']) copyFileSync(new URL(f, src), new URL(f, out));
const slug = h => h.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const page = (h, i) => i ? `${slug(h)}.html` : 'index.html';
config.houses.forEach((h, i) => {
  const data = { cut: h.cut, demo: state.demo, ...houseTable(state, h.id) };
  const rows = pick(data, defaults), json = `${slug(h)}.json`;
  const when = data.updated ? `Prices from ${new Date(data.updated).toISOString().slice(0, 16).replace('T', ' ')} UTC` : 'No prices yet';
  writeFileSync(new URL(json, out), JSON.stringify(data));
  writeFileSync(new URL(page(h, i), out), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Forever Farm: ${h.name}</title><meta name="description" content="What's worth farming and selling on the WoW: Forever PvP ${h.name} auction house, updated hourly.">
<link rel="stylesheet" href="style.css"><script type="module" src="app.js"></script></head><body data-src="${json}"><main>
<header><div><h1>Forever Farm</h1><p id="when">${when}</p></div><nav aria-label="Auction house">${config.houses.map((o, j) => `<a href="${j ? page(o, j) : './'}"${j === i ? ' aria-current="page"' : ''}>${o.name}</a>`).join('')}</nav></header>
<div id="notes">${notesHTML(data)}</div><div class="row" id="cats">${catsHTML(defaults)}</div>
<div class="row"><input id="q" type="search" placeholder="Search items" aria-label="Search items"><label>Units I'd farm <input id="units" type="number" min="1" value="100"></label><label>Min sold per day <input id="minsold" type="number" min="0" value="0"></label></div>
<div class="wrap"><table><thead><tr id="head">${headHTML(defaults)}</tr></thead><tbody id="body">${rowsHTML(rows, h.cut)}</tbody></table></div><p id="count">${countText(rows, data)}</p>
<footer><p><b>Farm value</b> is what your batch could bring after the ${h.cut * 100}% auction cut. It assumes you can take at most a quarter of a day's sales, so slow items don't float to the top. <b>Price</b> averages the cheapest 15% of units. <b>Sold per day</b> is estimated from listings that disappear between updates; some of those were cancelled. It doesn't know how long an item takes to farm.</p><p>PvP realms, ${config.region.toUpperCase()}. Data from the Blizzard Battle.net API. A fan project, not affiliated with or endorsed by Blizzard Entertainment.</p></footer>
</main></body></html>`);
  console.log(`${h.name}: ${data.rows.length} items`);
});
