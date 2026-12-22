// Shared by the build (to write the HTML) and the browser (to filter and sort it).
export const cats = { gather: 'All gathering', skinning: 'Skinning', herbalism: 'Herbalism', mining: 'Mining', cloth: 'Tailoring cloth', fishing: 'Fishing', enchanting: 'Enchanting', elemental: 'Elemental', materials: 'Other materials', weapons: 'Weapons', armor: 'Armor', recipes: 'Recipes', consumables: 'Consumables', other: 'Other', all: 'Everything' };
const gathering = ['skinning', 'herbalism', 'mining', 'cloth', 'fishing', 'enchanting', 'elemental'];
export const cols = [['name', 'Item'], ['cat', 'Type'], ['worth', 'Farm value'], ['price', 'Price each'], ['min', 'Cheapest'], ['soldPerDay', 'Sold per day'], ['listed', 'Listed'], ['vsWeek', 'vs. week']];
export const defaults = { cat: 'gather', sort: 'worth', dir: -1, units: 100, minsold: 0, q: '' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function money(c) {
  c = Math.round(c); const g = Math.floor(c / 1e4), s = Math.floor(c % 1e4 / 100), k = c % 100;
  if (g >= 100) return g.toLocaleString('en-US') + 'g';
  return [g && g + 'g', s && s + 's', ((!g && k) || !c) && k + 'c'].filter(Boolean).join(' ');
}
const num = n => n == null ? '–' : n > 0 && n < 1 ? '<1' : Math.round(n).toLocaleString('en-US');
export function worth(r, cut, units) {
  const room = (r.soldPerDay ?? r.listed) * 0.25; // assume you can take at most a quarter of a day's sales
  return r.price * (1 - cut) * Math.min(units, room);
}
export function pick(data, s) {
  const q = s.q.trim().toLowerCase();
  return data.rows
    .filter(r => (s.cat === 'all' || (s.cat === 'gather' ? gathering.includes(r.cat) : r.cat === s.cat)) && (!q || r.name.toLowerCase().includes(q)) && (!s.minsold || (r.soldPerDay ?? 0) >= s.minsold))
    .map(r => ({ ...r, worth: worth(r, data.cut, s.units) }))
    .sort((a, b) => {
      const x = a[s.sort], y = b[s.sort];
      if (x == null || y == null) return (x == null) - (y == null);
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * s.dir;
    });
}
export const headHTML = s => cols.map(([k, v]) => `<th${s.sort === k ? ` aria-sort="${s.dir < 0 ? 'descending' : 'ascending'}"` : ''}><button data-sort="${k}">${v}${s.sort === k ? (s.dir < 0 ? ' ↓' : ' ↑') : ''}</button></th>`).join('');
export const catsHTML = s => Object.entries(cats).map(([k, v]) => `<button data-cat="${k}" aria-pressed="${s.cat === k}">${v}</button>`).join('');
export const rowsHTML = (rows, cut) => rows.slice(0, 300).map(r => {
  const pct = Math.round((r.vsWeek ?? 0) * 100);
  return `<tr><td><span class="${esc(r.quality)}">${esc(r.name)}</span>${r.vendor && r.vendor >= r.price * (1 - cut) ? '<span class="tag">vendor pays more</span>' : ''}</td><td>${cats[r.cat]}</td><td class="worth">${money(r.worth)}</td><td>${money(r.price)}</td><td>${money(r.min)}</td><td>${num(r.soldPerDay)}</td><td>${num(r.listed)}</td><td class="${pct > 0 ? 'up' : pct < 0 ? 'down' : ''}">${r.vsWeek == null ? '–' : (pct > 0 ? '+' : '') + pct + '%'}</td></tr>`;
}).join('');
export const countText = (rows, data) => rows.length ? `${rows.length.toLocaleString('en-US')} items${rows.length > 300 ? ', showing the first 300' : ''}` : data.updated ? 'Nothing matches these filters.' : '';
export function notesHTML(data, now = Date.now()) {
  const n = [];
  if (data.demo) n.push('Demo numbers. These prices are invented, so don’t farm by them.');
  if (data.updated && now - data.updated > 4 * 3600e3) n.push(`These prices are ${Math.round((now - data.updated) / 3600e3)} hours old. The hourly update may have stopped.`);
  if (data.updated && !data.salesHours) n.push('Sales aren’t known until the second update, about an hour after the first. Until then, farm value leans on how many are listed.');
  else if (data.updated && data.salesHours < 12) n.push(`Sales are based on only ${Math.round(data.salesHours) || 1} h so far. They get steadier after a day.`);
  return n.map(t => `<div class="note">${t}</div>`).join('');
}
