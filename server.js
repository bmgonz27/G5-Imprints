// Minimal local server: serves public/ and the /api functions. No dependencies.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import * as price from './functions/api/price.js';
import * as products from './functions/api/products.js';

const api = { '/api/price': price, '/api/products': products };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const PORT = 8788;

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (api[url.pathname]) {
    const r = await api[url.pathname].onRequestGet({ request: new Request(url) });
    res.writeHead(r.status, { 'Content-Type': 'application/json' });
    return res.end(await r.text());
  }

  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  try {
    const body = await readFile(join('public', file));
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
