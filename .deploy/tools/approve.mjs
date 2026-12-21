#!/usr/bin/env node
// approve.mjs — يعتمد نسخة كاملة واحدة للمشروع (بعد ما البوابة تعدي) ويحفظها في مكان واحد.
// بعد كده أي شجرة ناقصة مقارنة بيها = النشر ممنوع.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { walk, treeIdentity, loadJSON, saveJSON, nowISO, git } from './lib.mjs';

const args = process.argv.slice(2);
const arg = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const root = path.resolve(arg('root', '.'));
const cfgPath = path.resolve(arg('config', path.join(root, '.deploy', 'project.json')));
const cfg = loadJSON(cfgPath);
if (!cfg) { console.error('approve: no project config'); process.exit(1); }
const toolsDir = path.dirname(new URL(import.meta.url).pathname);
const storeDir = path.resolve(arg('store', path.join(root, '.deploy', 'approved')));
const id = cfg.id || cfg.platform_project;

// 1. البوابة الأول — مفيش اعتماد لشجرة ناقصة
let gateOk = true, gateOut = '';
try {
  gateOut = execFileSync(process.execPath, [path.join(toolsDir, 'gate.mjs'), '--root', root, '--config', cfgPath], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { gateOk = false; gateOut = (e.stdout || '') + (e.stderr || ''); }
process.stdout.write(gateOut);
if (!gateOk) { console.error('✘ الشجرة ناقصة/فيه أخطاء — مفيش اعتماد.'); process.exit(1); }

// 2. البصمة
const files = walk(root);
const { treeHash, manifest } = treeIdentity(root, files);
const commit = git(root, ['rev-parse', 'HEAD']);
const version = arg('version', (commit ? commit.slice(0, 12) : treeHash.slice(0, 12)));

// 3. الحفظ في مكان واحد: مانيفست + نسخة كاملة مضغوطة
fs.mkdirSync(path.join(storeDir, version), { recursive: true });
saveJSON(path.join(storeDir, version, 'manifest.json'), { project: id, version, commit, tree_hash: treeHash, files: files.length, manifest, approved_at: nowISO() });
const tarPath = path.join(storeDir, version, `${id}-${version}.tar.gz`);
execFileSync('tar', ['-czf', tarPath, '-C', root, ...files], { stdio: 'pipe' });

// 4. الملف اللي البوابة بتقارن بيه
saveJSON(path.join(root, '.deploy', 'approved.json'), {
  project: id, version, commit, tree_hash: treeHash, files, approved_at: nowISO(), approved_by: 'approve.mjs', snapshot: tarPath,
});
// 5. تحديث بطاقة المشروع
const cur = loadJSON(path.join(root, '.deploy', 'project.json'), cfg);
cur.approved = { version, commit, tree_hash: treeHash, files: files.length, approved_at: nowISO(), snapshot: tarPath };
saveJSON(path.join(root, '.deploy', 'project.json'), cur);

const size = (fs.statSync(tarPath).size / 1024 / 1024).toFixed(1);
console.log('✔ اعتُمدت النسخة ' + version + ' · ' + files.length + ' ملف · tree ' + treeHash.slice(0, 16) + ' · لقطة ' + size + 'MB');
console.log('  ' + tarPath);
process.exit(0);
