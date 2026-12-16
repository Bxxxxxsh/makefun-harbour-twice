// A pocket static server for playing Harbour, Twice locally:
//   node serve.ts [port]     (default 8077)
// Serves game/ only, no network calls, no dependencies.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), 'game');
const port = Number(process.argv[2] ?? 8077);
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

createServer(async (req, res) => {
  const asked = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  const rel = normalize(asked === '/' ? 'index.html' : asked.slice(1));
  if (rel.startsWith('..')) {
    res.writeHead(403).end('outside the harbour');
    return;
  }
  try {
    const body = await readFile(join(root, rel));
    res.writeHead(200, { 'content-type': TYPES[extname(rel)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('no such pier');
  }
}).listen(port, () => {
  console.log(`Harbour, Twice is moored at http://localhost:${port}/ — mind the gulls.`);
});
