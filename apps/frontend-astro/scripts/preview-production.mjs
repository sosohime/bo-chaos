import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Read-only loopback preview of the existing Nginx layout: homepage at /,
// the generated Astro tree and its assets at /retire, and optional local 2027
// media at /static/2027 when BO_2027_MEDIA_DIR is set. Never a production server.
const root = fileURLToPath(new URL('../dist/', import.meta.url));
const media2027Root = process.env.BO_2027_MEDIA_DIR
  ? resolve(process.env.BO_2027_MEDIA_DIR)
  : null;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
};
const port = Number(process.argv[2] || 4322);

async function serveStreamWithRange(file, request, response) {
  const info = await stat(file);
  if (!info.isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }
  const contentType = types[extname(file)] || 'application/octet-stream';
  const range = request.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      response.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end();
      return;
    }
    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2]
      ? Math.min(Number(match[2]), info.size - 1)
      : info.size - 1;
    if (start >= info.size || end < start) {
      response.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end();
      return;
    }
    response.writeHead(206, {
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${info.size}`,
      'Content-Length': end - start + 1,
      'Cache-Control': 'no-store',
    });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    createReadStream(file, { start, end }).pipe(response);
    return;
  }
  response.writeHead(200, {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Content-Length': info.size,
    'Cache-Control': 'no-store',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(file).pipe(response);
}

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(
      new URL(request.url, 'http://127.0.0.1').pathname,
    );
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405).end();
      return;
    }
    if (media2027Root && path.startsWith('/static/2027/')) {
      const mediaFile = resolve(
        media2027Root,
        path.slice('/static/2027/'.length),
      );
      if (
        mediaFile !== media2027Root &&
        mediaFile.startsWith(media2027Root + sep)
      ) {
        await serveStreamWithRange(mediaFile, request, response);
        return;
      }
      response.writeHead(404).end('Not found');
      return;
    }
    if (path !== '/' && !path.startsWith('/retire/')) {
      response.writeHead(404).end('Not found');
      return;
    }
    let file = resolve(
      root,
      path === '/' ? 'index.html' : path.slice('/retire/'.length),
    );
    if (file !== resolve(root) && !file.startsWith(resolve(root) + sep)) {
      response.writeHead(404).end('Not found');
      return;
    }
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'Content-Length': body.length,
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () =>
  console.log(`Production-layout preview: http://127.0.0.1:${port}`),
);
