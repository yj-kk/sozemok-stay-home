#!/usr/bin/env node
/*
 * Writes one static page per language from templates/page.html, plus sitemap.xml and robots.txt.
 *
 *   npm run build
 *
 * Run it after changing js/stays.js, js/i18n.js or the template; the GitHub workflow runs it on every publish.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = require('./lib/pages.js');
const { LANGS } = require(join(ROOT, 'js/i18n.js'));
const { SITE, STAYS } = require(join(ROOT, 'js/stays.js'));
const { LIVE } = require(join(ROOT, 'js/live-data.js'));

/* Style and script files the page loads; each link gets a version from the file's content. */
const VERSIONED_ASSETS = ['/css/style.css', '/js/core.js', '/js/i18n.js', '/js/app.js'];

function writeFile(relativePath, content) {
  const target = join(ROOT, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  console.log(`Wrote ${relativePath}`);
}

function main() {
  const template = readFileSync(join(ROOT, 'templates/page.html'), 'utf8');
  const assetVersions = Object.fromEntries(VERSIONED_ASSETS
    .map((path) => [path, pages.assetVersion(readFileSync(join(ROOT, path.slice(1))))]));
  for (const lang of LANGS) {
    writeFile(pages.pageFile(lang), pages.renderPage({ lang, template, site: SITE, staysData: STAYS, live: LIVE, assetVersions }));
  }
  const lastmod = String(LIVE.updatedAt || new Date().toISOString()).slice(0, 10);
  writeFile('sitemap.xml', pages.sitemap(lastmod));
  writeFile('robots.txt', pages.robots());
}

try {
  main();
} catch (err) {
  console.error(`build failed: ${err.message}`);
  process.exitCode = 1;
}
