import { json } from '../_lib/util.js';
import { getJson, putJson } from '../_lib/store.js';

const FEED = 'https://www.fide.com/feed/';
const KEY = 'news:cache';
const TTL = 20 * 60 * 1000;

function unCdata(s) {
  return String(s || '').replace(/<!\[CDATA\[/g, '').replace(/\]\]>/g, '');
}
function unEnt(s) {
  return unCdata(s)
    .replace(/&#8217;|&rsquo;/g, '\u2019')
    .replace(/&#8216;|&lsquo;/g, '\u2018')
    .replace(/&#8220;|&ldquo;/g, '\u201c')
    .replace(/&#8221;|&rdquo;/g, '\u201d')
    .replace(/&#8211;|&ndash;/g, '\u2013')
    .replace(/&#8212;|&mdash;/g, '\u2014')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, '')
    .trim();
}

function parse(xml) {
  const items = [];
  const re = /<item\b[\s\S]*?<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) && items.length < 20) {
    const block = m[0];
    const pick = function (tag) {
      const r = new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>', 'i');
      const x = r.exec(block);
      return x ? unEnt(x[1]) : '';
    };
    const title = pick('title');
    const link = pick('link');
    if (!title || !link) continue;
    const date = pick('pubDate');
    let iso = '';
    if (date) { const d = new Date(date); if (!isNaN(d.getTime())) iso = d.toISOString(); }
    items.push({ t: title, u: link, d: iso, s: 'FIDE' });
  }
  return items;
}

export const onRequest = async function (ctx) {
  const env = ctx.env;
  let cache = await getJson(env, KEY, null);
  if (!cache || !cache.at || (Date.now() - cache.at) > TTL || !cache.items || !cache.items.length) {
    let items = null;
    try {
      const r = await fetch(FEED, { headers: { accept: 'application/rss+xml, application/xml' }, cf: { cacheTtl: 600 } });
      if (r.ok) items = parse(await r.text());
    } catch (e) { items = null; }
    if (items && items.length) {
      cache = { at: Date.now(), items: items, fetchedAt: new Date().toISOString() };
      try { await putJson(env, KEY, cache); } catch (e) {}
    }
  }
  if (!cache || !cache.items) return json({ ok: false, items: [], fetchedAt: null }, 200, { 'cache-control': 'public, max-age=300, s-maxage=1200' });
  return json({ ok: true, items: cache.items, fetchedAt: cache.fetchedAt || new Date(cache.at).toISOString() }, 200, { 'cache-control': 'public, max-age=300, s-maxage=1200' });
};
