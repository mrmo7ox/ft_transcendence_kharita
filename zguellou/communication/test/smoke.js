const io = require('socket.io-client');

const BASE = 'http://localhost:7001';
const USER_TOKEN = "JWT_HERE";
const ADMIN_TOKEN = "JWT_HERE";

async function main() {
  const user = io(BASE, { auth: { token: USER_TOKEN } });
  const admin = io(BASE, { auth: { token: ADMIN_TOKEN } });

  user.on('connect', () => console.log('[user] connected', user.id));
  admin.on('connect', () => console.log('[admin] connected', admin.id));

  admin.on('request:new', (r) => console.log('[admin] request:new', r.id));
  user.on('notification:new', (n) => console.log('[user] notification:new', n.type));

  await new Promise((r) => user.on('connect', r));
  await new Promise((r) => admin.on('connect', r));

  const res = await fetch(`${BASE}/api/requests`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${USER_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'smoke', content: 'test' }),
  }).then(r => r.json());

  console.log('[test] created request', res.request.id);

  const fulfil = await fetch(`${BASE}/api/requests/${res.request.id}/fulfill`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${ADMIN_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'approved', admin_message: 'ok' }),
  }).then(r => r.json());

  console.log('[test] fulfilled', fulfil.request.status);

  setTimeout(() => process.exit(0), 2000);
}

main().catch(e => { console.error(e); process.exit(1); });