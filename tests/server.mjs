import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt',
  '.pdf': 'application/pdf',
};

export function createPortfolioServer() {
  return createServer(async (request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400).end();
      return;
    }

    if (pathname.startsWith('/portfolio/')) pathname = pathname.slice('/portfolio'.length);
    if (pathname === '/') pathname = '/index.html';
    const publicFile = pathname === '/index.html' || /^\/(assets|scripts|styles)\/[a-z0-9_.-]+(?:\/[a-z0-9_.-]+)*$/i.test(pathname);
    const file = resolve(root, '.' + pathname);
    const type = contentTypes[extname(file)];
    if (!publicFile || !type || !file.startsWith(root)) {
      response.writeHead(404).end();
      return;
    }

    try {
      const content = await readFile(file);
      response.writeHead(200, {
        'Content-Type': type,
        'Content-Length': content.length,
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORTFOLIO_PORT || 4173);
  createPortfolioServer().listen(port, '127.0.0.1', () => {
    console.log('Portfolio preview at http://127.0.0.1:' + port + '/portfolio/');
  });
}
