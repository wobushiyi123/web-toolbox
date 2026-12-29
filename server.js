/* toolbox 前台发布数据服务（Node 16 零依赖，仅监听 127.0.0.1:3200）
 * GET  /api/published.json  -> 前台读取已发布的全部工具与分类（无需鉴权，nginx 不加 auth_basic）
 * POST /api/publish         -> 后台发布（nginx 对此路径启用 auth_basic，仅管理员可写）
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const DATA_DIR = '/var/lib/toolbox';
const DATA_FILE = path.join(DATA_DIR, 'published.json');
const PORT = 3299;
const MAX_BODY = 5 * 1024 * 1024;

function send(res, code, obj) {
  const body = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = (req.url || '').split('?')[0];
  if (req.method === 'GET' && url === '/api/published.json') {
    fs.readFile(DATA_FILE, 'utf8', (err, text) => {
      if (err) return send(res, 404, { error: 'no published data' });
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(text);
      return undefined;
    });
    return;
  }
  if (req.method === 'POST' && url === '/api/publish') {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      let data;
      try {
        data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch (e) {
        return send(res, 400, { error: 'invalid json' });
      }
      if (!data || !Array.isArray(data.items) || data.items.length > 10000) {
        return send(res, 400, { error: 'invalid items' });
      }
      const clean = {
        items: data.items.filter((it) => it && typeof it.name === 'string' && typeof it.url === 'string'),
        cats: Array.isArray(data.cats) ? data.cats : null,
        home: Array.isArray(data.home) ? data.home : null,
        at: Date.now(),
      };
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = DATA_FILE + '.tmp';
      try {
        if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, DATA_FILE + '.bak');
        fs.writeFileSync(tmp, JSON.stringify(clean), 'utf8');
        fs.renameSync(tmp, DATA_FILE);
      } catch (e) {
        return send(res, 500, { error: 'write failed' });
      }
      return send(res, 200, { ok: true, count: clean.items.length, at: clean.at });
    });
    return;
  }
  send(res, 404, { error: 'not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('toolbox-publish listening on 127.0.0.1:' + PORT);
});
