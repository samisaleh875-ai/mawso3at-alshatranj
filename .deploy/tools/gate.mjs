#!/usr/bin/env node
// gate.mjs — بوابة النشر. أي نشر لازم يعدي من هنا. مفيش نشر من نسخة ناقصة.
// exit 0 = pass (النشر مسموح) · exit 1 = refused (النشر ممنوع)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { walk, treeIdentity, loadJSON, saveJSON, nowISO } from './lib.mjs';

const args = process.argv.slice(2);
const arg = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes('--' + k);

const root = path.resolve(arg('root', '.'));
const cfgPath = arg('config', path.join(root, '.deploy', 'project.json'));
const cfg = loadJSON(cfgPath);
if (!cfg) { console.error('GATE: no project config at ' + cfgPath); process.exit(1); }

const approvedPath = arg('approved', path.join(root, '.deploy', 'approved.json'));
const approved = loadJSON(approvedPath);
const outPath = arg('out', '');
const report = {
  gate: 'deploy-gate', version: 1, project: cfg.id || cfg.platform_project,
  ran_at: nowISO(), root, checks: [], failures: [], warnings: [], stats: {},
};
const fail = (check, detail, items = []) => {
  report.checks.push({ check, result: 'FAIL', detail, items: items.slice(0, 40), count: items.length });
  report.failures.push({ check, detail, count: items.length });
};
const pass = (check, detail = '', stats = {}) => report.checks.push({ check, result: 'PASS', detail, ...stats });
const warn = (check, detail, items = []) => {
  report.checks.push({ check, result: 'WARN', detail, items: items.slice(0, 20), count: items.length });
  report.warnings.push({ check, detail, count: items.length });
};

// ---------- 0. الملفات ----------
let files;
try { files = walk(root); } catch (e) { fail('tree', 'cannot read tree: ' + e.message); }
report.stats.files = files.length;
if (!files || files.length === 0) { fail('tree', 'empty tree'); }

// ---------- 1. الملفات الأساسية والمسار الكامل ----------
const require = cfg.require || {};
const core = require.core || ['index.html', '404.html', 'robots.txt', 'sitemap.xml'];
const missingCore = core.filter(p => !fs.existsSync(path.join(root, p)));
if (missingCore.length) fail('core-files', 'الملفات الأساسية ناقصة', missingCore);
else pass('core-files', 'كل الملفات الأساسية موجودة (' + core.length + ')');

const dirs = require.dirs || [];
const missingDirs = dirs.filter(d => {
  const full = path.join(root, d);
  return !fs.existsSync(full) || !fs.statSync(full).isDirectory() || fs.readdirSync(full).length === 0;
});
if (missingDirs.length) fail('required-dirs', 'مجلدات أساسية ناقصة أو فاضية', missingDirs);
else if (dirs.length) pass('required-dirs', 'المجلدات الأساسية موجودة (' + dirs.join(', ') + ')');

if (require.functions) {
  const fdir = path.join(root, 'functions');
  const fcount = fs.existsSync(fdir) ? walk(fdir).length : 0;
  if (!fcount) fail('functions', 'المشروع ده الـAPI بتاعه في functions/ — الشجرة من غيرها ناقصة والنشر ممنوع', ['functions/']);
  else pass('functions', 'functions/ موجودة (' + fcount + ' ملف)');
}

// ---------- 2. مقارنة بالنسخة المعتمدة ----------
if (approved && Array.isArray(approved.files)) {
  const have = new Set(files);
  const missing = approved.files.filter(f => !have.has(f));
  report.stats.approved_files = approved.files.length;
  report.stats.missing_vs_approved = missing.length;
  if (missing.length) fail('approved-completeness', 'الشجرة ناقصة مقارنة بالنسخة المعتمدة (' + missing.length + ' ملف ناقص)', missing);
  else pass('approved-completeness', 'الشجرة مطابقة للمعتمدة في الوجود (' + approved.files.length + ' ملف)');
} else {
  warn('approved-completeness', 'مفيش نسخة معتمدة مسجلة للمشروع ده — أول نشر لازم يتعتمد الأول (approve.mjs)');
}

// ---------- 3. صياغة الجافاسكربت ----------
const jsFiles = files.filter(f => /\.(js|mjs)$/i.test(f));
const syntaxErrors = [];
for (const f of jsFiles) {
  const full = path.join(root, f);
  const src = fs.readFileSync(full, 'utf8');
  if (src.length > 3_000_000) continue;
  try { new vm.Script(src, { filename: f }); continue; } catch (e1) {
    if (/import|export|await is only valid/.test(String(e1.message))) {
      // ES module syntax: check it as a module in a temp .mjs
      try {
        const tmp = path.join('/tmp', 'gatesyn_' + process.pid + '_' + f.replace(/[\/]/g, '_') + '.mjs');
        fs.writeFileSync(tmp, src);
        execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
        fs.unlinkSync(tmp);
        continue;
      } catch (e2) {
        syntaxErrors.push(f + ': ' + String(e2.stderr || e2.message || e2).split('\n').slice(0, 2).join(' '));
        continue;
      }
    }
    syntaxErrors.push(f + ': ' + String(e1.message).split('\n')[0]);
  }
}
if (syntaxErrors.length) fail('js-syntax', 'أخطاء صياغة في جافاسكربت', syntaxErrors);
else pass('js-syntax', 'صفر أخطاء صياغة (' + jsFiles.length + ' ملف JS)');

// ---------- 4. مراجع HTML المحلية ----------
const htmlFiles = files.filter(f => /\.html?$/i.test(f));
const have = new Set(files);
const dirsHave = new Set();
for (const f of files) { let d = path.posix.dirname(f); while (d !== '.' && !dirsHave.has(d)) { dirsHave.add(d); d = path.posix.dirname(d); } }
const missingRefs = [];
let refCount = 0;
const ATTR = /(?:href|src|poster|action)\s*=\s*["']([^"']+)["']/gi;
for (const f of htmlFiles.slice(0, 4000)) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  let m;
  while ((m = ATTR.exec(src))) {
    let u = m[1].trim();
    if (!u || u.startsWith('#') || u.startsWith('//') || /^[a-z]+:/i.test(u)) continue;
    if (/[{}<>]|\$\{/.test(u)) continue;
    u = u.split('#')[0].split('?')[0];
    if (!u) continue;
    let rel = u.startsWith('/') ? u.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(f), u));
    rel = rel.replace(/\/$/, '');
    if (!rel || rel === '.') continue;
    refCount++;
    const cands = [rel, rel + '.html', rel + '/index.html', rel + '.js', rel + '.css'];
    if (cands.some(c => have.has(c)) || dirsHave.has(rel)) continue;
    missingRefs.push(f + ' → ' + u);
  }
}
report.stats.html_files = htmlFiles.length;
report.stats.refs_checked = refCount;
if (missingRefs.length) fail('html-refs', 'ملفات مطلوبة في الصفحات مش موجودة (' + missingRefs.length + ')', missingRefs);
else pass('html-refs', 'كل المراجع المحلية موجودة (' + refCount + ' مرجع في ' + htmlFiles.length + ' صفحة)');

// ---------- 5. أسرار ممنوعة ----------
const secretPatterns = [
  [/Bearer\s+[A-Za-z0-9._\-]{25,}/, 'bearer token'],
  [/["'](?:sk|pk)_(?:live|test)_[A-Za-z0-9]{16,}["']/, 'stripe key'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}\b/, 'github token'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/CLOUDFLARE_API_TOKEN\s*[:=]\s*["'][^"']{10,}/, 'cloudflare token'],
];
const secrets = [];
for (const f of files) {
  if (/\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf|mp3|mp4|zip|apk|pdf|wasm)$/i.test(f)) continue;
  const full = path.join(root, f);
  let src; try { src = fs.readFileSync(full, 'utf8'); } catch { continue; }
  if (src.length > 2_000_000) continue;
  for (const [re, label] of secretPatterns) if (re.test(src)) secrets.push(f + ' → ' + label);
}
if (secrets.length) fail('secrets', 'أسرار ممنوعة في الشجرة', secrets);
else pass('secrets', 'مفيش أسرار في الشجرة');

// ---------- 6. ملفات ممنوعة ----------
const forbidden = files.filter(f => {
  const b = path.basename(f);
  if (require.allow_worker_js) return false;
  return b === '_worker.js' || b === '_routes.json' || /\.(pem|p12|jks|keystore)$/i.test(b) || /(^|\/)\.env(\.|$)/.test(f);
});
if (forbidden.length) fail('forbidden-files', 'ملفات ممنوعة في الشجرة', forbidden);
else pass('forbidden-files', 'مفيش ملفات ممنوعة');

// ---------- 7. سلامة أساسية ----------
const idx = path.join(root, 'index.html');
if (!fs.existsSync(idx)) fail('sanity', 'مفيش index.html');
else {
  const sz = fs.statSync(idx).size;
  if (sz < 500) fail('sanity', 'index.html صغير بشكل مش طبيعي (' + sz + ' بايت)');
  else pass('sanity', 'index.html ' + sz + ' بايت · ' + files.length + ' ملف');
}

// ---------- النتيجة ----------
const { treeHash } = treeIdentity(root, files);
report.tree_hash = treeHash;
report.result = report.failures.length ? 'REFUSED' : 'PASS';
report.finished_at = nowISO();
if (outPath) saveJSON(outPath, report);

const line = '─'.repeat(64);
console.log(line);
console.log('بوابة النشر · ' + (report.project || '?') + ' · ' + report.result);
console.log(line);
for (const c of report.checks) {
  const mark = c.result === 'PASS' ? '✔' : c.result === 'WARN' ? '!' : '✘';
  console.log(mark + ' ' + c.check.padEnd(22) + ' ' + (c.detail || ''));
  if (c.result === 'FAIL' && c.items && c.items.length) for (const it of c.items.slice(0, 8)) console.log('    · ' + it);
  if (c.result === 'FAIL' && c.count > 8) console.log('    · … و' + (c.count - 8) + ' غيرها');
}
console.log(line);
console.log('tree ' + treeHash.slice(0, 16) + ' · ' + files.length + ' ملف · ' + report.failures.length + ' فشل · ' + report.warnings.length + ' تحذير');
if (report.failures.length) {
  console.log('النتيجة: ممنوع النشر. صلّح اللي فوق وأعد المحاولة.');
  process.exit(1);
}
console.log('النتيجة: النشر مسموح.');
process.exit(0);
