import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// 天线博物馆静态服务（AI Studio / 本地预览用）
// 本地缺失的标本图/参考图由服务端同源代理拉取自 GitHub Pages 线上版（带内存缓存），
// 避免浏览器 302 跨域跳转导致 Three.js WebGL2 texSubImage2D 触发 SecurityError。
const ORIGIN = 'https://cclyliuyi.github.io/antenna-museum';
const PORT =
  process.env.NODE_ENV === 'production' && !process.env.NGINX_PORT && process.env.PORT
    ? Number(process.env.PORT)
    : Number(process.env.DEFAULT_APP_PORT) || 3000;
const ROOT = path.resolve(process.cwd());
const PROXY_CACHE = new Map();
const MAX_CACHE_BYTES = 48 * 1024 * 1024;
let cachedBytes = 0;

function cacheSet(key, entry) {
  if (entry.body.length > 4 * 1024 * 1024) return;
  if (PROXY_CACHE.has(key)) {
    cachedBytes -= PROXY_CACHE.get(key).body.length;
    PROXY_CACHE.delete(key);
  }
  while (cachedBytes + entry.body.length > MAX_CACHE_BYTES && PROXY_CACHE.size > 0) {
    const oldestKey = PROXY_CACHE.keys().next().value;
    cachedBytes -= PROXY_CACHE.get(oldestKey).body.length;
    PROXY_CACHE.delete(oldestKey);
  }
  PROXY_CACHE.set(key, entry);
  cachedBytes += entry.body.length;
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.json': 'application/json',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json',
  '.mp4': 'video/mp4', '.webm': 'video/webm',
};

const server = http.createServer(async (req, res) => {
  const rawUrl = req.url || '/';
  const qIndex = rawUrl.indexOf('?');
  const rawPath = qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl;
  const query = qIndex >= 0 ? rawUrl.slice(qIndex) : '';

  let p;
  try {
    p = decodeURIComponent(rawPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    return res.end('bad request');
  }

  p = p.split('\\').join('/');
  if (p.includes('\0') || p.includes('..')) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    return res.end('bad request');
  }

  const trimmed = p.replace(/^\/+/, '');
  const isTrailingSlash = p.endsWith('/');
  const resolved = path.resolve(ROOT, trimmed);
  if (resolved !== ROOT && !resolved.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('forbidden');
  }

  let file = resolved;
  let stat = null;
  try {
    stat = fs.statSync(file);
    if (stat.isDirectory()) {
      if (!isTrailingSlash) {
        const cleanPath = trimmed ? `/${trimmed}/` : '/';
        res.writeHead(302, { Location: cleanPath + query });
        return res.end();
      }
      file = path.join(file, 'index.html');
      stat = fs.statSync(file);
    }
  } catch {
    stat = null;
  }

  if (stat && stat.isFile()) {
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Access-Control-Allow-Origin': '*',
    });
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(file);
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('internal error');
    });
    return stream.pipe(res);
  }

  const remotePath = isTrailingSlash ? `${trimmed}index.html` : trimmed;
  const cached = PROXY_CACHE.get(remotePath);
  if (cached) {
    // Move to most-recently-used position
    PROXY_CACHE.delete(remotePath);
    PROXY_CACHE.set(remotePath, cached);
    res.writeHead(200, {
      'Content-Type': cached.contentType,
      'Content-Length': cached.body.length,
      'Cache-Control': 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
    });
    return res.end(req.method === 'HEAD' ? undefined : cached.body);
  }

  const encodedRemote = remotePath.split('/').map(encodeURIComponent).join('/');
  const upstreamUrl = `${ORIGIN}/${encodedRemote}`;
  try {
    const upstream = await fetch(upstreamUrl, {
      method: req.method === 'HEAD' ? 'HEAD' : 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });
    if (!upstream.ok) {
      res.writeHead(upstream.status, { 'Content-Type': 'text/plain' });
      return res.end(upstream.status === 404 ? 'not found' : 'upstream error');
    }
    const contentType =
      upstream.headers.get('content-type') ||
      MIME[path.extname(remotePath).toLowerCase()] ||
      'application/octet-stream';
    if (req.method === 'HEAD') {
      const len = upstream.headers.get('content-length');
      const headers = {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*',
      };
      if (len) headers['Content-Length'] = len;
      res.writeHead(200, headers);
      return res.end();
    }
    const body = Buffer.from(await upstream.arrayBuffer());
    cacheSet(remotePath, { body, contentType });
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': body.length,
      'Cache-Control': 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
    });
    return res.end(body);
  } catch {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    return res.end('bad gateway');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${PORT}/ (0.0.0.0:${PORT})`);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
  });
}
