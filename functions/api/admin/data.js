import { json } from '../../_lib/util.js';
import { guard } from '../../_lib/admin.js';
import { getJson } from '../../_lib/store.js';

function ms(t) { return Number(t) || 0; }

export const onRequest = guard(async function (ctx) {
  const env = ctx.env;
  const requests = await getJson(env, 'vipreq:list', []);
  const feedback = await getJson(env, 'fb:list', []);
  const codes = await getJson(env, 'vipcode:list', []);
  const seen = await getJson(env, 'admin:seen', { fb: 0, vip: 0 });
  const auditList = await getJson(env, 'audit:list', []);
  const flagList = await getJson(env, 'cheat:flags', []);

  /* the accounts that exist, so the admin can see who is on the site before
     anything is written from them (leaderboard seeding included) */
  const users = [];
  const db = env.DB;
  if (db && typeof db.prepare === 'function') {
    try {
      const res = await db.prepare("SELECT k, v FROM kv WHERE k LIKE 'u:%' LIMIT 500").all();
      const rows = (res && res.results) || [];
      for (let i = 0; i < rows.length; i++) {
        let u = null;
        try { u = JSON.parse(rows[i].v); } catch (e) { u = null; }
        if (!u || !u.username) continue;
        users.push({
          username: u.username,
          rating: u.rating || 1200,
          games: u.games || 0,
          puzzles: u.puzzles || 0,
          created_at: u.created_at || null,
          migrated: !!u.migrated
        });
      }
      users.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
    } catch (e) { /* keep the panel working even if the query fails */ }
  }

  const reqs = (Array.isArray(requests) ? requests : []).map(function (r) {
    return {
      id: r.id, phone: r.phone, username: r.username || '', plan: r.plan, ref: r.ref, at: r.at,
      status: r.status || 'pending', code: r.code || '', seen: ms(r.at) <= ms(seen.vip)
    };
  });
  const fbs = (Array.isArray(feedback) ? feedback : []).map(function (f) {
    return {
      id: f.id, kind: f.kind, msg: f.msg, name: f.name || '', contact: f.contact || '',
      page: f.page || '', at: f.at, seen: ms(f.at) <= ms(seen.fb)
    };
  });
  return json({
    ok: true,
    counts: {
      vip_pending: reqs.filter(function (r) { return r.status !== 'active'; }).length,
      vip_total: reqs.length,
      fb_unread: fbs.filter(function (f) { return !f.seen; }).length,
      fb_total: fbs.length,
      codes_unused: (Array.isArray(codes) ? codes : []).length
    },
    requests: reqs.slice(0, 100),
    feedback: fbs.slice(0, 100),
    codes: (Array.isArray(codes) ? codes : []).slice(0, 100),
    seen: { fb: ms(seen.fb), vip: ms(seen.vip) },
    audit: (Array.isArray(auditList) ? auditList : []).slice(0, 50),
    flags: (Array.isArray(flagList) ? flagList : []).slice(0, 50),
    flags_total: (Array.isArray(flagList) ? flagList : []).length,
    users: users,
    users_total: users.length
  });
});
