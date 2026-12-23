#!/usr/bin/env node
/**
 * Static i18n audit for Shatranj Encyclopedia.
 * Run from the repository root: node scripts/audit-i18n.mjs
 * Add --strict to return a non-zero exit code when locale gaps are found.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const LOCALES = ['ar', 'en', 'es'];
const EXCLUDED = new Set(['node_modules', '.git', '.wrangler']);
const files = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && EXCLUDED.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(full);
  }
}

function routeFor(file) {
  const path = relative(ROOT, file).split(sep).join('/');
  for (const locale of ['en', 'es']) {
    if (path.startsWith(locale + '/')) return { locale, route: path.slice(locale.length + 1) };
  }
  return { locale: 'ar', route: path };
}

function keysIn(html) {
  return [...html.matchAll(/data-i18n(?:-aria|-ph)?=["']([^"']+)["']/g)].map(m => m[1]);
}

await walk(ROOT);
const dictionaries = {};
for (const locale of LOCALES) {
  try { dictionaries[locale] = JSON.parse(await readFile(join(ROOT, 'lang', locale + '.json'), 'utf8')); }
  catch { dictionaries[locale] = {}; }
}
const dictionariesForAudit = dictionaries;\nconst pages = new Map(LOCALES.map(locale => [locale, new Map()]));
const metadata = new Map();
for (const file of files) {
  const source = await readFile(file, 'utf8');
  const item = routeFor(file);
  pages.get(item.locale).set(item.route, { file: relative(ROOT, file), source });
  metadata.set(item.file, {
    lang: (source.match(/<html[^>]*\blang=["']([^"']+)/i) || [])[1] || null,
    hasHreflang: /rel=["']alternate["'][^>]*hreflang=/i.test(source),
    noindex: /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(source)
  });
}

const arabicRoutes = [...pages.get('ar').keys()].sort();
const routeCoverage = {};
for (const locale of LOCALES) {
  const current = pages.get(locale);
  const missing = arabicRoutes.filter(route => !current.has(route));
  routeCoverage[locale] = {
    htmlPages: current.size,
    coveragePercent: locale === 'ar' ? 100 : Number(((arabicRoutes.length - missing.length) / Math.max(arabicRoutes.length, 1) * 100).toFixed(1)),
    missingCounterparts: missing
  };
}

const baseKeys = Object.keys(dictionaries.ar);
const dictionaryCoverage = {};
for (const locale of LOCALES) {
  const dict = dictionaries[locale];
  dictionaryCoverage[locale] = {
    keys: Object.keys(dict).length,
    missingArabicKeys: baseKeys.filter(key => !(key in dict)),
    extraKeys: Object.keys(dict).filter(key => !(key in dictionaries.ar))
  };
}

const hreflangMissing = [];
const htmlLangMissing = [];
for (const [file, meta] of metadata) {
  if (meta.noindex) continue;
  if (!meta.lang) htmlLangMissing.push(file);
  if (!meta.hasHreflang) hreflangMissing.push(file);
}

const report = {
  generatedAt: new Date().toISOString(),
  scope: 'Static HTML route and dictionary coverage; this does not judge translation quality or JavaScript-generated strings.',
  routeCoverage,
  dictionaryCoverage,
  metadata: {
    publicHtmlPages: [...metadata.values()].filter(x => !x.noindex).length,
    missingHtmlLang: htmlLangMissing,
    missingHreflang: hreflangMissing
  }
};
process.stdout.write(JSON.stringify(report, null, 2) + '\n');
const hasGaps = LOCALES.some(locale => routeCoverage[locale].missingCounterparts.length || dictionaryCoverage[locale].missingArabicKeys.length) || pageKeyGaps.length || htmlLangMissing.length || hreflangMissing.length;
if (process.argv.includes('--strict') && hasGaps) process.exitCode = 1;
