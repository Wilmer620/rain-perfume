const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const handleFinder = require('./fragrance-finder/server.cjs').createFinderHandler();

const PORT = Number(process.env.PORT || 3186);
const DATA_DIR = path.join(__dirname, 'data');
const SUBSCRIBERS_FILE = path.join(DATA_DIR, 'subscribers.json');

// Ensure data dir
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(SUBSCRIBERS_FILE)) fs.writeFileSync(SUBSCRIBERS_FILE, '[]', 'utf-8');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg':  'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
  '.mp3':  'audio/mpeg',
  '.ico':  'image/x-icon',
};

function serveStatic(req, res) {
  const parsed = url.parse(req.url, true);
  let pathname = parsed.pathname;
  try { pathname = decodeURIComponent(pathname); } catch (e) { res.writeHead(400); res.end('Bad Request'); return; }
  if (pathname === '/') pathname = '/index.html';
  if (pathname.endsWith('/')) pathname += 'index.html';
  let filePath = path.join(__dirname, pathname);
  // Security: no directory traversal
  filePath = path.normalize(filePath);
  if (!filePath.startsWith(__dirname + path.sep) && filePath !== __dirname) { res.writeHead(403); res.end('Forbidden'); return; }

  const resource = path.relative(__dirname, filePath).split(path.sep);
  if (resource[0] === 'data' || resource.some(part => part.startsWith('.')) || /(?:^server\.(?:js|cjs)$|^package(?:-lock)?\.json$)/.test(path.basename(filePath))) { res.writeHead(404); res.end(); return; }
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') { res.writeHead(404); res.end('Not Found'); return; }
      if (err.code === 'EISDIR') { res.writeHead(404); res.end('Not Found'); return; }
      res.writeHead(500); res.end('Server Error');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

function handleSubscribe(req, res) {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    try {
      const { contact, type } = JSON.parse(body);
      if (!contact || !type) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, msg: '请填写邮箱或手机号' }));
        return;
      }
      if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, msg: '邮箱格式不正确' }));
        return;
      }
      if (type === 'phone' && !/^[\d\-+() ]{7,18}$/.test(contact)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, msg: '手机号格式不正确' }));
        return;
      }

      const subs = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, 'utf-8'));
      // Dedup
      if (subs.find(s => s.contact === contact)) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, msg: '你已在降雨预报中 ☔' }));
        return;
      }

      subs.push({ contact, type, subscribedAt: new Date().toISOString() });
      fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(subs, null, 2), 'utf-8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, msg: '订阅成功！下一场雨来临时，你会第一个知道。' }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, msg: '请求格式错误' }));
    }
  });
}

// Admin: serve subscriber data as JSON
function handleAdmin(req, res) {
  const subs = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, 'utf-8'));
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(subs));
}

// Admin: login check (simple shared password)
function checkAdminAuth(req) {
  const parsed = url.parse(req.url, true);
  const key = parsed.query.key;
  return Boolean(process.env.ADMIN_KEY) && key === process.env.ADMIN_KEY;
}

const server = http.createServer((req, res) => {
  if (handleFinder(req, res)) return;
  const parsed = url.parse(req.url, true);
  if (req.method === 'POST' && parsed.pathname === '/api/subscribe') {
    handleSubscribe(req, res);
  } else if (parsed.pathname === '/api/admin') {
    if (!checkAdminAuth(req)) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }
    handleAdmin(req, res);
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, process.env.HOST || '127.0.0.1', () => {
  console.log("RAIN · http://" + (process.env.HOST || "127.0.0.1") + ":" + PORT);
});
