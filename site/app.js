import { defaults, pick, headHTML, catsHTML, rowsHTML, countText, notesHTML } from './view.js';
const $ = id => document.getElementById(id);
const s = { ...defaults };
try { Object.assign(s, JSON.parse(localStorage.ff || '{}'), { q: '' }); } catch {}
const keep = () => { try { localStorage.ff = JSON.stringify(s); } catch {} };
let data;
function draw() {
  if (!data) return;
  const rows = pick(data, s);
  $('head').innerHTML = headHTML(s); $('cats').innerHTML = catsHTML(s);
  $('body').innerHTML = rowsHTML(rows, data.cut); $('count').textContent = countText(rows, data); $('notes').innerHTML = notesHTML(data);
  if (data.updated) $('when').textContent = 'Prices from ' + new Date(data.updated).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}
const change = patch => { Object.assign(s, patch); keep(); draw(); };
$('cats').onclick = e => { const k = e.target.dataset.cat; if (k) { change({ cat: k }); document.querySelector(`[data-cat="${k}"]`)?.focus(); } };
$('head').onclick = e => {
  const k = e.target.dataset.sort; if (!k) return;
  change({ sort: k, dir: s.sort === k ? -s.dir : k === 'name' || k === 'cat' ? 1 : -1 }); document.querySelector(`[data-sort="${k}"]`)?.focus();
};
$('units').value = s.units; $('minsold').value = s.minsold;
$('q').oninput = e => change({ q: e.target.value });
$('units').oninput = e => change({ units: Math.max(1, +e.target.value || 1) });
$('minsold').oninput = e => change({ minsold: Math.max(0, +e.target.value || 0) });
async function load() {
  try { const r = await fetch(document.body.dataset.src, { cache: 'no-cache' }); if (r.ok) { data = await r.json(); draw(); } } catch {}
}
load(); setInterval(load, 10 * 60e3);
