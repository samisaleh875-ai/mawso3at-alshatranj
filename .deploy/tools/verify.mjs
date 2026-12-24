#!/usr/bin/env node
// verify.mjs — فحص ما بعد النشر. كل صفحة ٢٠٠ · كل /api/* بيرجع JSON · الأيقونات موجودة ·
// صفر أخطاء JS في الكونسول · صفر 404 على الأصول · صفر سكرول أفقي على ٣٦٠/٣٩٠/١٤٤٠.
// exit 0 = pass · exit 1 = fail (النشر لازم يرجع)
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { loadJSON, saveJSON, nowISO } from './lib.mjs';

const args = process.argv.slice(2);
const arg = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const list = (k, d = '') => { const v = arg(k, d); return v ? v.split(',').map(s => s.trim()).filter(Boolean) : []; };

const base = arg('base').replace(/\/$/, '');
if (!base) { console.error('verify: --base required'); process.exit(1); }
const cfg = loadJSON(arg('config', path.join(process.cwd(), '.deploy', 'project.json'))) || {};
const pages = list('pages').length ? list('pages') : (cfg.pages || ['/']);
const apis = list('api').length ? list('api') : (cfg.api || []);
const widths = (list('widths').length ? list('widths') : (cfg.widths || [360, 390, 1440])).map(Number);
const outPath = arg('out', '');
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome';

const report = { verify: 'post-deploy', version: 1, project: cfg.id || '', base, ran_at: nowISO(), widths, pages: [], api: [], icons: [], failures: [], warnings: [], requests: 0 };
const addFail = (kind, msg) => { report.failures.push({ kind, msg }); };

let browser;
try {
  browser = await puppeteer.launch({
    executablePath: chrome, headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--hide-scrollbars'],
  });
} catch (e) {
  report.failures.push({ kind: 'browser', msg: 'cannot launch chrome: ' + e.message });
  if (outPath) saveJSON(outPath, report);
  console.error('verify: cannot launch chrome: ' + e.message);
  process.exit(1);
}

async function fetchText(url) {
  const r = await fetch(url, { redirect: 'follow' });
  const buf = Buffer.from(await r.arrayBuffer());
  return { status: r.status, ct: r.headers.get('content-type') || '', buf };
}

for (const p of pages) {
  const url = base + p;
  for (const w of widths) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    const cur = { consoleErrors: [], pageErrors: [], failedReqs: [], badResponses: [] };
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    page.on('console', m => { if (m.type() === 'error') cur.consoleErrors.push(m.text().slice(0, 300)); });
    page.on('pageerror', e => cur.pageErrors.push(String(e.message || e).slice(0, 300)));
    page.on('requestfailed', r => cur.failedReqs.push(r.url() + ' :: ' + (r.failure() ? r.failure().errorText : '')));
    page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) cur.badResponses.push(r.status() + ' ' + r.url()); });
    let status = 0, scroll = null, title = '';
    try {
      const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 40000 });
      status = resp ? resp.status() : 0;
      await new Promise(r => setTimeout(r, Number(process.env.SETTLE_MS || 1500)));
      title = await page.title().catch(() => '');
      scroll = await page.evaluate(() => {
        const d = document.documentElement;
        const sw = Math.max(d.scrollWidth, document.body ? document.body.scrollWidth : 0);
        return { overflow: sw - window.innerWidth, innerWidth: window.innerWidth, scrollWidth: sw };
      });
    } catch (e) {
      addFail('page-load', p + ' @' + w + ': ' + String(e.message).split('\n')[0]);
    }
    const rec = { page: p, width: w, url, status, title, overflow: scroll ? scroll.overflow : null, consoleErrors: cur.consoleErrors.length, pageErrors: cur.pageErrors.length, failedRequests: cur.failedReqs.length, badResponses: cur.badResponses.length };
    report.pages.push(rec);
    report.requests++;
    if (status !== 200) addFail('status', p + ' @' + w + ' رجّعت ' + status);
    if (scroll && scroll.overflow > 1) addFail('hscroll', p + ' @' + w + ' فيها سكرول أفقي ' + scroll.overflow + 'px (scrollWidth ' + scroll.scrollWidth + ' > ' + scroll.innerWidth + ')');
    if (cur.consoleErrors.length) addFail('console', p + ' @' + w + ': ' + cur.consoleErrors.length + ' خطأ كونسول — ' + cur.consoleErrors.slice(0, 3).join(' | '));
    if (cur.pageErrors.length) addFail('js-error', p + ' @' + w + ': ' + cur.pageErrors.slice(0, 3).join(' | '));
    if (cur.failedReqs.length) addFail('asset-404', p + ' @' + w + ': ' + cur.failedReqs.length + ' أصل فشل — ' + cur.failedReqs.slice(0, 3).join(' | '));
    if (cur.badResponses.length) addFail('bad-response', p + ' @' + w + ': ' + cur.badResponses.slice(0, 3).join(' | '));
    await ctx.close();
  }
}

for (const a of apis) {
  const url = base + a;
  const rec = { endpoint: a, url };
  try {
    const { status, ct, buf } = await fetchText(url);
    const body = buf.toString('utf8', 0, 160);
    rec.status = status; rec.content_type = ct;
    const isJson = /json/i.test(ct);
    const looksHtml = /^\s*<(!doctype|html)/i.test(body);
    rec.json = isJson && !looksHtml;
    if (!isJson || looksHtml) addFail('api-not-json', a + ' رجّع ' + status + ' ' + ct + ' — لازم JSON. أول ٨٠ حرف: ' + body.slice(0, 80).replace(/\s+/g, ' '));
    else if (status >= 400) addFail('api-status', a + ' رجّع ' + status);
  } catch (e) {
    rec.error = String(e.message).slice(0, 200);
    addFail('api-error', a + ': ' + rec.error);
  }
  report.requests++;
  report.api.push(rec);
}

const iconPaths = ['/favicon.ico'];
try {
  const { buf } = await fetchText(base + '/');
  const html = buf.toString('utf8');
  for (const m of html.matchAll(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/gi)) {
    const href = (m[0].match(/href=["']([^"']+)["']/) || [])[1];
    if (href && !/^https?:|^\/\//i.test(href) && !iconPaths.includes(href)) iconPaths.push(href.startsWith('/') ? href : '/' + href);
  }
} catch {}
for (const ip of iconPaths) {
  try {
    const { status, ct, buf } = await fetchText(base + ip);
    const ok = status === 200 && /image|icon|octet-stream|svg/i.test(ct) && buf.length > 100;
    report.icons.push({ path: ip, status, content_type: ct, bytes: buf.length, ok });
    if (!ok) addFail('icon', ip + ' رجّع ' + status + ' ' + ct + ' (' + buf.length + ' بايت)');
  } catch (e) { addFail('icon', ip + ': ' + e.message); }
  report.requests++;
}

await browser.close();
report.finished_at = nowISO();
report.result = report.failures.length ? 'FAIL' : 'PASS';
report.summary = { pages_checked: report.pages.length, api_checked: report.api.length, icons_checked: report.icons.length, failures: report.failures.length, requests: report.requests };
if (outPath) saveJSON(outPath, report);

const L = '─'.repeat(64);
console.log(L);
console.log('فحص ما بعد النشر · ' + (report.project || base) + ' · ' + report.result);
console.log(L);
const perPage = {};
for (const p of report.pages) {
  const s = perPage[p.page] = perPage[p.page] || { widths: 0, bad: 0, maxOver: 0 };
  s.widths++;
  s.maxOver = Math.max(s.maxOver, p.overflow || 0);
  if (p.status !== 200 || p.consoleErrors || p.pageErrors || p.failedRequests || p.badResponses || (p.overflow || 0) > 1) s.bad++;
}
for (const [p, s] of Object.entries(perPage)) console.log((s.bad ? '✘' : '✔') + ' ' + p.padEnd(28) + s.widths + ' مقاس · سكرول أفقي أقصى ' + s.maxOver + 'px');
for (const a of report.api) console.log((a.json ? '✔' : '✘') + ' ' + a.endpoint.padEnd(28) + (a.status || '') + ' ' + (a.content_type || a.error || ''));
for (const i of report.icons) console.log((i.ok ? '✔' : '✘') + ' ' + i.path.padEnd(28) + i.status + ' ' + i.content_type);
console.log(L);
if (report.failures.length) {
  console.log('فشل: ' + report.failures.length);
  for (const f of report.failures.slice(0, 15)) console.log('  ✘ [' + f.kind + '] ' + f.msg);
  if (report.failures.length > 15) console.log('  … و' + (report.failures.length - 15) + ' غيرها');
  process.exit(1);
}
console.log('النتيجة: الموقع سليم · ' + report.pages.length + ' صفحة/مقاس · ' + report.api.length + ' API · ' + report.icons.length + ' أيقونة · ' + report.requests + ' طلب');
process.exit(0);
