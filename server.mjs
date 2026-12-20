import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// 天线博物馆静态服务（AI Studio / 本地预览用）
// 仓库只含代码与页面，标本图/参考图不在仓库内；
// 本地缺失的文件自动 302 到 GitHub Pages 线上版，页面功能完整。
const ORIGIN = 'https://cclyliuyi.github.io/antenna-museum';
const PORT = 3000;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.json': 'application/json',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json',
};

http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  p = p.split('\\').join('/');
  if (p.includes('..')) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    return res.end('bad request');
  }
  p = p.replace(/^\/+/, '');
  const file = path.join(process.cwd(), p);
  if (fs.existsSync(file) && fs.statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  } else {
    res.writeHead(302, { Location: ORIGIN + '/' + p });
    res.end();
  }
}).listen(PORT, '0.0.0.0', () => console.log(`antenna museum on http://0.0.0.0:${PORT}`));
