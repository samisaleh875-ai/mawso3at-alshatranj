#!/usr/bin/env node
// deploy.mjs — المسار الوحيد المسموح للنشر.
// بوابة → نشر → فحص في نفس الدقيقة → رجوع تلقائي لو أي حاجة فشلت → تحديث السجل.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { walk, treeIdentity, loadJSON, saveJSON, nowISO, cfUpload, productionDeployments, rollbackTo, git } from './lib.mjs';

const args = process.argv.slice(2);
const arg = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes('--' + k);

const root = path.resolve(arg('root', '.'));
const cfgPath = path.resolve(arg('config', path.join(root, '.deploy', 'project.json')));
const cfg = loadJSON(cfgPath);
if (!cfg) { console.error('deploy: no project config at ' + cfgPath); process.exit(1); }
const project = arg('project', cfg.platform_project);
const branch = arg('branch', cfg.branch || 'main');
const preview = has('preview');
const dryRun = has('dry-run');
const outDir = path.resolve(arg('out', path.join(root, '.deploy', 'reports')));
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const toolsDir = path.dirname(new URL(import.meta.url).pathname);

const t0 = Date.now();
const log = (...a) => console.log(...a);
const result = { project, root, started_at: nowISO(), steps: [] };

function step(name, data = {}) { result.steps.push({ name, at: nowISO(), ...data }); }

function runNode(script, argv, { allowFail = false } = {}) {
  try {
    const out = execFileSync(process.execPath, [path.join(toolsDir, script), ...argv], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { code: 0, out };
  } catch (e) {
    if (!allowFail) return { code: e.status || 1, out: (e.stdout || '') + (e.stderr || '') };
    return { code: e.status || 1, out: (e.stdout || '') + (e.stderr || '') };
  }
}

// ---------- 1. البوابة ----------
log('▸ بوابة النشر…');
const gateOut = path.join(outDir, `gate-${stamp}.json`);
const gate = runNode('gate.mjs', ['--root', root, '--config', cfgPath, '--out', gateOut], { allowFail: true });
process.stdout.write(gate.out);
step('gate', { code: gate.code, report: gateOut });
if (gate.code !== 0) {
  result.result = 'REFUSED_BY_GATE';
  result.finished_at = nowISO();
  result.seconds = Math.round((Date.now() - t0) / 1000);
  saveJSON(path.join(outDir, `deploy-${stamp}.json`), result);
  updateRegistry({ last_deploy: { at: nowISO(), by: 'deploy.mjs', result: 'refused_by_gate', note: 'الشجرة ناقصة/فيه أخطاء — النشر اتمنع' } });
  console.error('✘ البوابة رفضت النشر. مفيش أي حاجة اتنشرت.');
  process.exit(1);
}

// ---------- 2. النشرة السابقة (هدف الرجوع) ----------
let previous = null;
try {
  const list = await productionDeployments(project, 5);
  previous = list.find(d => d.environment === 'production') || null;
} catch (e) { log('! مقدرتش أقرأ النشرات السابقة: ' + e.message); }
if (previous) log('▸ النسخة الحالية: ' + previous.short_id + ' (' + previous.created_on + ')');
step('previous', { deployment: previous ? previous.short_id : null });

if (dryRun) {
  result.result = 'DRY_RUN_OK';
  result.finished_at = nowISO();
  saveJSON(path.join(outDir, `deploy-${stamp}.json`), result);
  log('▸ تجربة جافة: البوابة عدّت والنشر اتخطى (--dry-run).');
  process.exit(0);
}

// ---------- 3. النشر ----------
const files = walk(root);
const { treeHash } = treeIdentity(root, files);
const commit = git(root, ['rev-parse', 'HEAD']);
log('▸ نشر ' + files.length + ' ملف على ' + project + ' (' + (preview ? 'معاينة' : 'إنتاج') + ')…');
let dep;
try {
  dep = await cfUpload(project, root, files, {
    branch: preview ? 'gate-verify' : branch,
    commitHash: commit || treeHash.slice(0, 40),
    commitMessage: `gate:${treeHash.slice(0, 12)} files:${files.length} by:instinct`,
  });
} catch (e) {
  result.result = 'UPLOAD_FAILED';
  result.error = e.message;
  result.finished_at = nowISO();
  saveJSON(path.join(outDir, `deploy-${stamp}.json`), result);
  updateRegistry({ last_deploy: { at: nowISO(), by: 'deploy.mjs', result: 'upload_failed', note: e.message } });
  console.error('✘ النشر فشل قبل ما يبدأ: ' + e.message);
  process.exit(1);
}
const deployEnd = Date.now();
log('▸ اتنشر: ' + dep.id + ' · ' + (dep.url || ''));
step('deploy', { deployment_id: dep.id, url: dep.url, short_id: (dep.url || '').split('//')[1]?.split('.')[0] });

// ---------- 4. استنى الموقع يبقى متاح ----------
let base = (arg('base', cfg.url || dep.url || '')).replace(/\/$/, '');
let ready = false;
if (!arg('base') && dep.url) {
  try { const r = await fetch(base + '/', { redirect: 'follow' }); if (r.status !== 200) base = dep.url.replace(/\/$/, ''); } catch { base = dep.url.replace(/\/$/, ''); }
}
for (let i = 0; i < 30; i++) {
  try {
    const r = await fetch(base + '/', { redirect: 'follow' });
    if (r.status === 200) { ready = true; break; }
  } catch {}
  await new Promise(r => setTimeout(r, 2000));
}
step('ready', { ready, waited_s: Math.round((Date.now() - deployEnd) / 1000) });

// ---------- 5. الفحص بعد النشر ----------
log('▸ فحص ما بعد النشر…');
const verifyOut = path.join(outDir, `verify-${stamp}.json`);
const v = runNode('verify.mjs', ['--base', base, '--config', cfgPath, '--out', verifyOut], { allowFail: true });
process.stdout.write(v.out);
step('verify', { code: v.code, report: verifyOut });
const verifyEnd = Date.now();

// ---------- 6. الرجوع التلقائي ----------
if (v.code !== 0) {
  log('▸ الفحص فشل — رجوع تلقائي للنسخة السابقة…');
  if (!previous) {
    result.result = 'FAILED_NO_ROLLBACK_TARGET';
    result.finished_at = nowISO();
    saveJSON(path.join(outDir, `deploy-${stamp}.json`), result);
    updateRegistry({ last_deploy: { at: nowISO(), by: 'deploy.mjs', result: 'failed_no_rollback_target', deployment_id: dep.id } });
    console.error('✘ فشل ومفيش نسخة سابقة أرجع لها. تدخل يدوي مطلوب.');
    process.exit(1);
  }
  try {
    await rollbackTo(project, previous.id);
  } catch (e) {
    result.result = 'ROLLBACK_FAILED';
    result.error = e.message;
    result.finished_at = nowISO();
    saveJSON(path.join(outDir, `deploy-${stamp}.json`), result);
    updateRegistry({ last_deploy: { at: nowISO(), by: 'deploy.mjs', result: 'rollback_failed', note: e.message } });
    console.error('✘ الرجوع فشل: ' + e.message);
    process.exit(1);
  }
  const rbEnd = Date.now();
  let back = false;
  for (let i = 0; i < 30; i++) {
    try { const r = await fetch(base + '/', { redirect: 'follow' }); if (r.status === 200) { back = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 2000));
  }
  const v2Out = path.join(outDir, `verify-after-rollback-${stamp}.json`);
  const v2 = runNode('verify.mjs', ['--base', base, '--config', cfgPath, '--out', v2Out], { allowFail: true });
  process.stdout.write(v2.out);
  const total = Math.round((rbEnd - deployEnd) / 1000);
  result.result = v2.code === 0 ? 'ROLLED_BACK' : 'ROLLED_BACK_STILL_FAILING';
  result.rollback = { to: previous.short_id, at: nowISO(), seconds_after_deploy: total, verify_after: v2.code === 0 ? 'pass' : 'fail', report: v2Out };
  result.finished_at = nowISO();
  result.seconds = Math.round((Date.now() - t0) / 1000);
  saveJSON(path.join(outDir, `deploy-${stamp}.json`), result);
  updateRegistry({
    last_deploy: { at: nowISO(), by: 'deploy.mjs', result: 'rolled_back', deployment_id: dep.id, rolled_back_to: previous.short_id, seconds_after_deploy: total },
    last_check: { at: nowISO(), result: v2.code === 0 ? 'pass_after_rollback' : 'fail', failures: v2.code === 0 ? 0 : 1, report: v2Out },
  });
  console.error('✘✘ النشر اتلغى ورجعنا لـ' + previous.short_id + ' بعد ' + total + ' ثانية. الفحص بعد الرجوع: ' + (v2.code === 0 ? 'سليم' : 'لسه فيه مشاكل'));
  process.exit(1);
}

// ---------- 7. نجاح ----------
const verifySeconds = Math.round((verifyEnd - deployEnd) / 1000);
result.result = 'DEPLOYED';
result.deployment_id = dep.id;
result.tree_hash = treeHash;
result.files = files.length;
result.finished_at = nowISO();
result.seconds = Math.round((Date.now() - t0) / 1000);
result.verify_seconds_after_deploy = verifySeconds;
saveJSON(path.join(outDir, `deploy-${stamp}.json`), result);
updateRegistry({
  approved: { version: dep.id, deployment_id: dep.id, commit: commit || '', tree_hash: treeHash, files: files.length, approved_at: nowISO(), approved_by: 'deploy.mjs' },
  last_deploy: { at: nowISO(), by: 'deploy.mjs', result: 'success', deployment_id: dep.id, short_id: (dep.url || '').split('//')[1]?.split('.')[0], tree_hash: treeHash, files: files.length },
  last_check: { at: nowISO(), result: 'pass', failures: 0, report: verifyOut, seconds_after_deploy: verifySeconds },
});
console.log('✔ النشر خلص والفحص عدّ في ' + verifySeconds + ' ثانية · ' + files.length + ' ملف · ' + dep.id);
process.exit(0);

// ---------- السجل ----------
function updateRegistry(patch) {
  const regPath = arg('registry', '');
  const projPath = path.join(root, '.deploy', 'project.json');
  try {
    const cur = loadJSON(projPath, cfg) || cfg;
    const merged = { ...cur, ...patch };
    merged.approved = { ...(cur.approved || {}), ...(patch.approved || {}) };
    merged.last_deploy = patch.last_deploy || cur.last_deploy || null;
    merged.last_check = patch.last_check || cur.last_check || null;
    saveJSON(projPath, merged);
  } catch (e) { console.error('! تعذر تحديث سجل المشروع: ' + e.message); }
  if (regPath) {
    try {
      const reg = loadJSON(regPath, { projects: [] });
      const i = reg.projects.findIndex(p => (p.id || p.platform_project) === (cfg.id || project));
      const patchProj = { ...patch };
      if (i >= 0) reg.projects[i] = { ...reg.projects[i], ...patchProj, approved: { ...(reg.projects[i].approved || {}), ...(patch.approved || {}) } };
      reg.updated_at = nowISO();
      saveJSON(regPath, reg);
    } catch (e) { console.error('! تعذر تحديث السجل المركزي: ' + e.message); }
  }
}
