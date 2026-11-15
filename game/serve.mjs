// Minimal static server. ES modules will not load from file://, so the game needs one.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('.', import.meta.url).pathname;
const PORT = Number(process.env.PORT ?? 4321);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  // normalize() collapses ../ so a crafted URL cannot escape the game folder.
  const rel = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const file = join(ROOT, rel === '/' ? 'roster.html' : rel);
  try {
    const body = await readFile(file);
    // No caching: ES module URLs carry no version, so a cached module silently serves old
    // code after an edit and the page breaks in ways that do not match the source.
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store, must-revalidate',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  }
});

// A busy port usually means the server is already up from an earlier run, which is not an
// error worth a stack trace. Step up a few ports, then say where it actually landed.
let port = PORT;
server.on('error', (err) => {
  if (err.code !== 'EADDRINUSE') throw err;
  if (port - PORT >= 10) {
    console.error(`ports ${PORT}-${port} are all busy. Set PORT=<n> to choose another.`);
    process.exit(1);
  }
  console.log(`port ${port} is busy \u2014 the game may already be running at http://localhost:${port}/`);
  server.listen(++port);
});
server.on('listening', () => console.log(`game: http://localhost:${port}/`));
server.listen(port);
