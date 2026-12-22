// Local preview only. GitHub Pages does this job once it's published.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json' };
createServer(async (req, res) => {
  const name = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
  try {
    if (!/^[a-z0-9-]+\.(html|js|css|json)$/.test(name)) throw 0;
    const body = await readFile(new URL(`dist/${name}`, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[name.split('.')[1]] + '; charset=utf-8' }); res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(3113, '127.0.0.1', () => console.log('Preview at http://localhost:3113'));
