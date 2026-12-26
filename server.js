// Serves the game from /public and relays player positions inside each room
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000, ROOT = path.join(__dirname, 'public'), MAX = 6;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const file = path.join(ROOT, path.normalize(url === '/' ? '/index.html' : url));
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const rooms = new Map();
let nextId = 1;
const wss = new WebSocketServer({ server, maxPayload: 8192 });
const send = (ws, msg) => { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); };

wss.on('connection', ws => {
  const id = 'p' + nextId++;
  let room = null;
  ws.alive = true;
  ws.on('pong', () => ws.alive = true);
  ws.on('error', () => {});
  ws.on('message', raw => {
    let d;
    try { d = JSON.parse(raw); } catch { return; }
    if (!d || typeof d !== 'object') return;
    if (!room) {
      if (typeof d.join !== 'string' || !/^[A-Z0-9]{3,8}$/.test(d.join)) return;
      const members = rooms.get(d.join) || new Set();
      if (members.size >= MAX) { send(ws, { full: 1 }); return ws.close(); }
      room = d.join;
      rooms.set(room, members.add(ws));
      return send(ws, { joined: room });
    }
    if (!Array.isArray(d.f) || !Array.isArray(d.s)) return;
    rooms.get(room).forEach(o => o !== ws && send(o, { s: d.s, c: d.c, f: d.f, id }));
  });
  ws.on('close', () => {
    const members = rooms.get(room);
    if (!members) return;
    members.delete(ws);
    members.forEach(o => send(o, { id, gone: 1 }));
    if (!members.size) rooms.delete(room);
  });
});

// drop players whose connection died silently
setInterval(() => wss.clients.forEach(ws => {
  if (!ws.alive) return ws.terminate();
  ws.alive = false;
  ws.ping();
}), 15000);

server.listen(PORT, () => console.log('Affeninsel: http://localhost:' + PORT));
