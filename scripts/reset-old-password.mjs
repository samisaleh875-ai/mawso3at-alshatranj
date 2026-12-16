#!/usr/bin/env node
/* إعادة كلمة سر لحساب قديم (المرحّل من الباك-إند القديم).
   الاستخدام:
     node scripts/reset-old-password.mjs <username> <site-url> <admin-password-file>
   - بيولّد كلمة سر عشوائية ويكتبها في ملف مؤقت (بيطبع المسار، مش الكلمة).
   - بيحسب PBKDF2-SHA256 (10000 دورة) بنفس صيغة الدخول الجديدة.
   - بيبعت الملح والهاش بس لـ /api/admin/set-credential بهيدر x-admin-key.
   - بعد كده: tools vault create --kind login --name "..." --password-path <الملف>
     عشان الكلمة تتخزن في الخزنة وتطلع copy_url لسامي. */
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { writeFileSync, readFileSync } from 'node:fs';

const [username, site, keyFile] = process.argv.slice(2);
if (!username || !site || !keyFile) {
  console.error('usage: node reset-old-password.mjs <username> <site-url> <admin-password-file>');
  process.exit(2);
}
const words = ['nimer', 'saqr', 'fahd', 'asad', 'nusr', 'dhib', 'hisan', 'taj', 'sayf', 'qamar', 'najm', 'bahr'];
const pw = words[randomBytes(1)[0] % words.length] + '-' + (randomBytes(2).readUInt16BE(0) % 9000 + 1000) + '-' + randomBytes(2).toString('hex');
const salt = randomBytes(16).toString('hex');
const iter = 10000;
const hash = pbkdf2Sync(pw, Buffer.from(salt, 'hex'), iter, 32, 'sha256').toString('hex');
const out = '/tmp/reset-' + username + '.txt';
writeFileSync(out, pw + '\n', { mode: 0o600 });

const key = readFileSync(keyFile, 'utf8').trim();
const res = await fetch(site.replace(/\/$/, '') + '/api/admin/set-credential', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-admin-key': key },
  body: JSON.stringify({ username, salt, hash, iter })
});
const body = await res.json().catch(() => ({}));
console.log(JSON.stringify({ status: res.status, ok: !!body.ok, username: body.username || null, password_file: out }));
if (!body.ok) process.exit(1);
