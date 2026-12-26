import assert from 'node:assert/strict';

function makeKv() {
  const rows = new Map();
  return {
    rows,
    async get(key) { return rows.has(key) ? rows.get(key) : null; },
    async put(key, value) { rows.set(key, String(value)); },
    async delete(key) { rows.delete(key); }
  };
}

function makeEnv() {
  return {
    KV: makeKv(),
    VIP_ADMIN_PASSWORD: 'admin-secret',
    CF_PAGES_BRANCH: 'main'
  };
}

async function read(res) {
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch (e) { body = { raw: text }; }
  return { status: res.status, body: body, headers: res.headers };
}

function req(path, opts) {
  const o = opts || {};
  const headers = Object.assign({ 'cf-connecting-ip': o.ip || '203.0.113.10' }, o.headers || {});
  if (o.cookie) headers.cookie = o.cookie;
  if (o.admin) headers['x-admin-key'] = 'admin-secret';
  const init = { method: o.method || 'GET', headers: headers };
  if (o.body !== undefined) {
    init.method = o.method || 'POST';
    headers['content-type'] = 'application/json';
    init.body = JSON.stringify(o.body);
  }
  return new Request('https://mawso3at-alshatranj.pages.dev' + path, init);
}

async function load(mod) {
  return import(new URL('../functions/' + mod, import.meta.url));
}

const store = await load('_lib/store.js');
const auth = await load('_lib/auth.js');
const gate = await load('_lib/gate.js');
const vipLib = await load('_lib/vip.js');
const me = await load('api/me.js');
const login = await load('api/login.js');
const register = await load('api/register.js');
const profile = await load('api/profile.js');
const vipGet = await load('api/vip/index.js');
const vipReq = await load('api/vip/request.js');
const vipAdmin = await load('api/admin/vipreq.js');
const activate = await load('api/admin/activate.js');

async function seedUser(env, username, extra) {
  const h = await auth.hashPassword('password1');
  const u = Object.assign({
    username: username,
    salt: h.salt,
    hash: h.hash,
    iter: h.iter,
    rating: 1200,
    games: 0, wins: 0, draws: 0, losses: 0, puzzles: 0, analyses: 0,
    country: '',
    email: username + '@example.com',
    avatar: 0,
    created_at: 1,
    pv: 0
  }, extra || {});
  await store.putJson(env, 'u:' + username.toLowerCase(), u);
  const token = await auth.startSession(env, username.toLowerCase(), 0);
  return { user: u, cookie: 'sc_sess=' + token };
}

{
  const env = makeEnv();
  const guest = await read(await me.onRequest({ request: req('/api/me'), env: env }));
  assert.equal(guest.status, 200);
  assert.equal(guest.body.user, null);
}

{
  const env = makeEnv();
  const a = await seedUser(env, 'sami');
  const mine = await read(await me.onRequest({ request: req('/api/me', { cookie: a.cookie }), env: env }));
  assert.equal(mine.body.user.vip, false);
  assert.equal(mine.body.user.vipUntil, null);
  assert.equal(mine.body.user.phone, null);
  assert.equal(await gate.isVip(env, a.user), false);

  const until = new Date(Date.now() + 86400000).toISOString();
  a.user.vipUntil = until;
  await store.putJson(env, 'u:sami', a.user);
  const vipMe = await read(await me.onRequest({ request: req('/api/me', { cookie: a.cookie }), env: env }));
  assert.equal(vipMe.body.user.vip, true);
  assert.equal(vipMe.body.user.vipUntil, until);
  const fresh = await store.getJson(env, 'u:sami', null);
  assert.equal(await gate.isVip(env, fresh), true);
}

{
  const env = makeEnv();
  const a = await seedUser(env, 'noura', { phone: '01012345678' });
  const until = new Date(Date.now() + 10 * 86400000).toISOString();
  await store.putJson(env, 'vip:01012345678', { until: until, plan: 'month' });
  const mine = await read(await me.onRequest({ request: req('/api/me', { cookie: a.cookie }), env: env }));
  assert.equal(mine.body.user.vip, true);
  assert.equal(mine.body.user.vipUntil, until);
  assert.equal(mine.body.user.phone, '01012345678');
  const fresh = await store.getJson(env, 'u:noura', null);
  assert.equal(await gate.isVip(env, fresh), mine.body.user.vip);
  const st = await vipLib.vipState(env, fresh);
  assert.equal(st.vip, true);
}

{
  const env = makeEnv();
  await seedUser(env, 'loginuser', { vipUntil: new Date(Date.now() + 86400000).toISOString(), phone: '01112345678' });
  const logged = await read(await login.onRequest({
    request: req('/api/login', { body: { username: 'loginuser', password: 'password1' } }),
    env: env
  }));
  assert.equal(logged.body.ok, true);
  assert.equal(logged.body.user.vip, true);
  assert.equal(logged.body.user.phone, '01112345678');
}

{
  const env = makeEnv();
  const created = await read(await register.onRequest({
    request: req('/api/register', { body: { username: 'newbie', password: 'password1' } }),
    env: env
  }));
  assert.equal(created.body.ok, true);
  assert.equal(created.body.user.vip, false);
  assert.equal(created.body.user.vipUntil, null);
  assert.equal(created.body.user.phone, null);
}

{
  const env = makeEnv();
  const a = await seedUser(env, 'owner', { phone: '01212345678', vipUntil: new Date(Date.now() + 86400000).toISOString() });
  const stranger = await seedUser(env, 'viewer');
  const viewed = await read(await profile.onRequest({
    request: req('/api/profile?u=owner', { cookie: stranger.cookie }),
    env: env
  }));
  assert.equal(viewed.body.user.username, 'owner');
  assert.equal(viewed.body.user.phone, undefined);
  assert.equal(viewed.body.user.vip, undefined);
  assert.equal(viewed.body.user.email, undefined);
  const self = await read(await profile.onRequest({
    request: req('/api/profile', { cookie: a.cookie }),
    env: env
  }));
  assert.equal(self.body.user.phone, '01212345678');
  assert.equal(self.body.user.vip, true);
}

{
  const env = makeEnv();
  const anon = await read(await vipGet.onRequest({
    request: req('/api/vip?phone=01012345678'),
    env: env
  }));
  assert.equal(anon.status, 401);
  assert.equal(anon.body.ok, false);

  await store.putJson(env, 'vip:01099999999', {
    until: new Date(Date.now() + 86400000).toISOString(),
    plan: 'year'
  });
  const a = await seedUser(env, 'checker', { phone: '01012345678' });
  const own = await read(await vipGet.onRequest({
    request: req('/api/vip?phone=01099999999', { cookie: a.cookie }),
    env: env
  }));
  assert.equal(own.status, 200);
  assert.equal(own.body.vip, false);
  assert.equal(own.body.phone, '01012345678');
  assert.equal(own.body.active, false);
  assert.equal(own.body.pendingRequest, null);

  const admin = await read(await vipGet.onRequest({
    request: req('/api/vip?phone=01099999999', { admin: true }),
    env: env
  }));
  assert.equal(admin.status, 200);
  assert.equal(admin.body.active, true);
  assert.equal(admin.body.plan, 'year');
}

{
  const env = makeEnv();
  const a = await seedUser(env, 'payer');
  const first = await read(await vipReq.onRequest({
    request: req('/api/vip/request', {
      cookie: a.cookie,
      body: { phone: '01012345678', plan: 'month', ref: 'TX-1001' }
    }),
    env: env
  }));
  assert.equal(first.status, 200);
  assert.equal(first.body.ok, true);
  const list = await store.getJson(env, 'vipreq:list', []);
  assert.equal(list[0].username, 'payer');
  assert.equal(list[0].ref, 'TX1001');
  const linked = await store.getJson(env, 'u:payer', null);
  assert.equal(linked.phone, '01012345678');

  const dup = await read(await vipReq.onRequest({
    request: req('/api/vip/request', {
      ip: '203.0.113.11',
      body: { phone: '01012345678', plan: 'month', ref: 'tx1001' }
    }),
    env: env
  }));
  assert.equal(dup.status, 409);
  assert.equal(dup.body.error, 'duplicate_ref');
}

{
  const env = makeEnv();
  let last = null;
  for (let i = 0; i < 6; i++) {
    last = await read(await vipReq.onRequest({
      request: req('/api/vip/request', {
        ip: '198.51.100.20',
        body: { phone: '01512345678', plan: 'year', ref: 'RATE' + i + '99' }
      }),
      env: env
    }));
  }
  assert.equal(last.status, 429);
  assert.equal(last.body.error, 'rate_limited');
  assert.match(last.body.message, /ساعة|hour/i);
}

{
  const env = makeEnv();
  const a = await seedUser(env, 'buyer');
  const submitted = await read(await vipReq.onRequest({
    request: req('/api/vip/request', {
      cookie: a.cookie,
      body: { phone: '01055556666', plan: 'month', ref: 'PAY555', username: 'buyer' }
    }),
    env: env
  }));
  const id = submitted.body.id;
  const activated = await read(await vipAdmin.onRequest({
    request: req('/api/admin/vipreq', { admin: true, body: { id: id, action: 'activate' } }),
    env: env
  }));
  assert.equal(activated.body.ok, true);
  assert.equal(activated.body.username, 'buyer');
  const user = await store.getJson(env, 'u:buyer', null);
  assert.ok(user.vipUntil);
  assert.equal(user.phone, '01055556666');
  const rec = await store.getJson(env, 'vip:01055556666', null);
  assert.equal(rec.until, user.vipUntil);
  const mine = await read(await me.onRequest({ request: req('/api/me', { cookie: a.cookie }), env: env }));
  assert.equal(mine.body.user.vip, true);
  assert.equal(await gate.isVip(env, user), true);

  const pending = await read(await vipGet.onRequest({
    request: req('/api/vip', { cookie: a.cookie }),
    env: env
  }));
  assert.equal(pending.body.vip, true);
}

{
  const env = makeEnv();
  await seedUser(env, 'manual', { phone: '01100001111' });
  const done = await read(await activate.onRequest({
    request: req('/api/admin/activate', { admin: true, body: { username: 'manual', plan: 'year' } }),
    env: env
  }));
  assert.equal(done.body.ok, true);
  const user = await store.getJson(env, 'u:manual', null);
  const rec = await store.getJson(env, 'vip:01100001111', null);
  assert.equal(user.vipUntil, done.body.until);
  assert.equal(rec.until, done.body.until);
}

{
  const env = makeEnv();
  const a = await seedUser(env, 'waiter', { phone: '01077778888' });
  await vipReq.onRequest({
    request: req('/api/vip/request', {
      cookie: a.cookie,
      body: { phone: '01077778888', plan: 'month', ref: 'WAIT123' }
    }),
    env: env
  });
  const st = await read(await vipGet.onRequest({
    request: req('/api/vip', { cookie: a.cookie }),
    env: env
  }));
  assert.equal(st.body.vip, false);
  assert.equal(st.body.pendingRequest.status, 'pending');
}

{
  const env = makeEnv();
  const first = await read(await vipReq.onRequest({
    request: req('/api/vip/request', {
      body: { phone: '01012121212', plan: 'month', ref: 'REUSE1', username: 'ghost' }
    }),
    env: env
  }));
  assert.equal(first.body.ok, true);
  const rejected = await read(await vipAdmin.onRequest({
    request: req('/api/admin/vipreq', { admin: true, body: { id: first.body.id, action: 'reject' } }),
    env: env
  }));
  assert.equal(rejected.body.status, 'rejected');
  const again = await read(await vipReq.onRequest({
    request: req('/api/vip/request', {
      ip: '203.0.113.44',
      body: { phone: '01012121212', plan: 'month', ref: 'REUSE1' }
    }),
    env: env
  }));
  assert.equal(again.status, 200);
  assert.equal(again.body.ok, true);
}

{
  const env = makeEnv();
  await seedUser(env, 'byphone', { phone: '01034343434' });
  await store.putJson(env, 'uphone:01034343434', 'byphone');
  const submitted = await read(await vipReq.onRequest({
    request: req('/api/vip/request', {
      body: { phone: '01034343434', plan: 'year', ref: 'PHONEACT1' }
    }),
    env: env
  }));
  const activated = await read(await activate.onRequest({
    request: req('/api/admin/activate', {
      admin: true,
      body: { request_id: submitted.body.id }
    }),
    env: env
  }));
  assert.equal(activated.body.ok, true);
  assert.equal(activated.body.username, 'byphone');
  const user = await store.getJson(env, 'u:byphone', null);
  assert.equal(user.vipUntil, activated.body.until);
}

console.log('vip api tests passed');

