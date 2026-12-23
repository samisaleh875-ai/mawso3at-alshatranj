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
    if (entry.isDirectory() && EXCLUDED.has(entry.name)) continue;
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
  const attrs = '(?:data-i18n(?:-aria|-ph)?|data-title-key|data-desc-key)';
  return [...html.matchAll(new RegExp(attrs + '=["\\']([^"\\']+)["\\']', 'g'))].map(m => m[1]);
}

await walk(ROOT);

const dictionaries = {};
for (const locale of LOCALES) {
  try {
    dictionaries[locale] = JSON.parse(await readFile(join(ROOT, 'lang', locale + '.json'), 'utf8'));
  } catch {
    dictionaries[locale] = {};
  }
}

const pages = new Map(LOCALES.map(locale => [locale, new Map()]));
const metadata = new Map();
const pageKeyGaps = [];

for (const file of files) {
  const source = await readFile(file, 'utf8');
  const item = routeFor(file);
  const relativePath = relative(ROOT, file).split(sep).join('/');
  pages.get(item.locale).set(item.route, { file: relativePath, source });
  const declaredLang = (source.match(/<html[^>]*\\blang=["']([^"']+)/i) || [])[1] || null;
  metadata.set(relativePath, {
    locale: item.locale,
    lang: declaredLang,
    hasHreflang: /rel=["']alternate["'][^>]*hreflang=/i.test(source),
    noindex: /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(source)
  });
  const missingKeys = [...new Set(keysIn(source).filter(key => !(key in dictionaries[item.locale])))];
  if (missingKeys.length) pageKeyGaps.push({ file: relativePath, locale: item.locale, missingKeys });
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
  const emptyValues = Object.entries(dict)
    .filter(([, value]) => typeof value !== 'string' || value.trim() === '')
    .map(([key]) => key);
  dictionaryCoverage[locale] = {
    keys: Object.keys(dict).length,
    missingArabicKeys: baseKeys.filter(key => !(key in dict)),
    extraKeys: Object.keys(dict).filter(key => !(key in dictionaries.ar)),
    emptyValues
  };
}

const hreflangMissing = [];
const htmlLangMissing = [];
const htmlLangMismatch = [];
for (const [file, meta] of metadata) {
  if (!meta.lang) htmlLangMissing.push(file);
  else if (meta.lang.toLowerCase().slice(0, 2) !== meta.locale) {
    htmlLangMismatch.push({ file, expected: meta.locale, actual: meta.lang });
  }
  if (!meta.noindex && !meta.hasHreflang) hreflangMissing.push(file);
}

const report = {
  generatedAt: new Date().toISOString(),
  scope: 'Static HTML route, visible text keys, title/description keys, dictionary completeness, HTML language declarations and alternate-language metadata. This does not judge translation quality or JavaScript-generated strings.',
  routeCoverage,
  dictionaryCoverage,
  pageKeyGaps,
  metadata: {
    publicHtmlPages: [...metadata.values()].filter(x => !x.noindex).length,
    missingHtmlLang: htmlLangMissing,
    htmlLangMismatch,
    missingHreflang: hreflangMissing
  }
};

process.stdout.write(JSON.stringify(report, null, 2) + '\\n');
const hasGaps =
  LOCALES.some(locale =>
    routeCoverage[locale].missingCounterparts.length ||
    dictionaryCoverage[locale].missingArabicKeys.length ||
    dictionaryCoverage[locale].emptyValues.length
  ) ||
  pageKeyGaps.length > 0 ||
  htmlLangMissing.length > 0 ||
  htmlLangMismatch.length > 0 ||
  hreflangMissing.length > 0;
if (process.argv.includes('--strict') && hasGaps) process.exitCode = 1;
