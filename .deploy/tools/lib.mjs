// lib.mjs — shared helpers for the deploy system (Sami sites).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

export const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || 'b78b62cb0dfd886b0eea19e52f3c6f06';
const TOKEN_FILE = '/home/sandbox/.vault/cloudflare-api-token-pages-deploy-94a0b7/password';

export function cfToken() {
  if (process.env.CLOUDFLARE_API_TOKEN) return process.env.CLOUDFLARE_API_TOKEN;
  try { return fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch { return ''; }
}

export function nowISO() { return new Date().toISOString().replace(/\.\d+Z$/, 'Z'); }

export function loadJSON(p, dflt = null) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return dflt; }
}
export function saveJSON(p, obj) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n');
}

export const IGNORE_DIRS = new Set(['.git', '.github', '.deploy', 'node_modules', '.wrangler', 'out', 'dist', '.cache']);
export const DOC_PATHS = /^(README\.md|SITE\.md|SNAPSHOT\.sha256|MANIFEST\.sha256|AI-BRIDGE\.md|HANDOVER\.md|VERIFY\.md|AGENTS\.md|DEPLOY-LAW\.md)$/;

export function walk(root, { includeDocs = false } = {}) {
  const out = [];
  (function rec(dir, rel) {
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) {
        if (IGNORE_DIRS.has(e.name)) continue;
        rec(path.join(dir, e.name), r);
      } else if (e.isFile()) {
        if (!includeDocs && DOC_PATHS.test(r)) continue;
        if (e.name === '.DS_Store') continue;
        out.push(r);
      }
    }
  })(root, '');
  return out.sort();
}

export function hashFile(p, algo = 'sha256') {
  return crypto.createHash(algo).update(fs.readFileSync(p)).digest('hex');
}

export function treeIdentity(root, files) {
  const h = crypto.createHash('sha256');
  const manifest = {};
  for (const f of files) {
    const d = hashFile(path.join(root, f), 'sha256');
    manifest[f] = d;
    h.update(d + '  ' + f + '\n');
  }
  return { treeHash: h.digest('hex'), manifest };
}

export async function cf(method, apiPath, { body, raw = false } = {}) {
  const token = cfToken();
  if (!token) throw new Error('no Cloudflare token available');
  const res = await fetch('https://api.cloudflare.com/client/v4' + apiPath, {
    method,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await res.json().catch(() => ({}));
  if (raw) return j;
  if (!j.success) {
    const msg = (j.errors || []).map(e => e.code + ' ' + e.message).join('; ') || ('HTTP ' + res.status);
    throw new Error('cloudflare ' + method + ' ' + apiPath + ': ' + msg);
  }
  return j.result;
}

export async function cfUpload(project, root, files, { branch = 'main', commitHash = '', commitMessage = '', production = true } = {}) {
  const token = cfToken();
  const manifest = {};
  const parts = [];
  for (const f of files) {
    const buf = fs.readFileSync(path.join(root, f));
    const md5 = crypto.createHash('md5').update(buf).digest('hex');
    manifest['/' + f] = md5;
    parts.push([md5, buf, f]);
  }
  const form = new FormData();
  form.append('manifest', JSON.stringify(manifest));
  form.append('branch', branch);
  if (commitHash) form.append('commit_hash', commitHash);
  if (commitMessage) form.append('commit_message', commitMessage);
  const seen = new Set();
  for (const [md5, buf, f] of parts) {
    if (seen.has(md5)) continue;
    seen.add(md5);
    form.append(md5, new Blob([buf]), path.basename(f));
  }
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${project}/deployments`, {
    method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: form,
  });
  const j = await res.json().catch(() => ({}));
  if (!j.success) {
    const msg = (j.errors || []).map(e => e.code + ' ' + e.message).join('; ') || ('HTTP ' + res.status);
    throw new Error('cloudflare upload failed: ' + msg);
  }
  return j.result;
}

export async function productionDeployments(project, limit = 10) {
  const r = await cf('GET', `/accounts/${ACCOUNT_ID}/pages/projects/${project}/deployments`);
  const list = (r || []).filter(d => d.environment === 'production');
  return list.slice(0, limit);
}

export async function rollbackTo(project, deploymentId) {
  return cf('POST', `/accounts/${ACCOUNT_ID}/pages/projects/${project}/deployments/${deploymentId}/rollback`, { body: {} });
}

export function git(root, args) {
  try { return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim(); } catch { return ''; }
}
