#!/usr/bin/env node
// rollback.mjs — رجوع يدوي/آلي لنشرة سابقة + فحص بعد الرجوع.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadJSON, saveJSON, nowISO, productionDeployments, rollbackTo, cf, ACCOUNT_ID } from './lib.mjs';

const args = process.argv.slice(2);
const arg = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const project = arg('project');
if (!project) { console.error('rollback: --project required'); process.exit(1); }
const cfg = loadJSON(arg('config', ''), null) || {};
const base = (arg('base', cfg.url || 'https://' + project + '.pages.dev')).replace(/\/$/, '');
const toolsDir = path.dirname(new URL(import.meta.url).pathname);

let target = arg('to', '');
if (!target) {
  const list = await productionDeployments(project, 10);
  const prev = list[1];
  if (!prev) { console.error('rollback: مفيش نشرة سابقة أرجع لها'); process.exit(1); }
  target = prev.id;
  console.log('▸ الهدف: ' + prev.short_id + ' (' + prev.created_on + ')');
} else if (!target.includes('-')) {
  const list = await cf('GET', `/accounts/${ACCOUNT_ID}/pages/projects/${project}/deployments`);
  const found = (list || []).find(d => d.short_id === target || d.id === target);
  if (!found) { console.error('rollback: مش لاقي النشرة ' + target); process.exit(1); }
  target = found.id;
}
const t = Date.now();
await rollbackTo(project, target);
console.log('▸ اترجع لـ' + target + '…');
for (let i = 0; i < 30; i++) {
  try { const r = await fetch(base + '/', { redirect: 'follow' }); if (r.status === 200) break; } catch {}
  await new Promise(r => setTimeout(r, 2000));
}
const out = arg('out', '');
const argv = ['--base', base];
if (arg('config')) argv.push('--config', arg('config'));
if (out) argv.push('--out', out);
let code = 0;
try { process.stdout.write(execFileSync(process.execPath, [path.join(toolsDir, 'verify.mjs'), ...argv], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })); }
catch (e) { code = e.status || 1; process.stdout.write((e.stdout || '') + (e.stderr || '')); }
console.log(code === 0 ? '✔ الرجوع تم والفحص سليم (' + Math.round((Date.now() - t) / 1000) + ' ثانية)' : '✘ الرجوع تم والفحص لسه فيه مشاكل');
process.exit(code);
