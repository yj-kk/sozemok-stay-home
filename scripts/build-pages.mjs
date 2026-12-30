#!/usr/bin/env node
/*
 * Writes the home page (templates/page.html) guide page (templates/guide.html), course page (templates/course.html)
 * and review page (templates/reviews.html)
 * of each language, plus sitemap.xml, robots.txt and llms.txt.
 *
 *   npm run build
 *
 * Run it after changing js/stays.js, js/i18n.js, data/ or a template; the GitHub workflow runs it on every publish.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = require('./lib/pages.js');
const guide = require('./lib/guide.js');
const course = require('./lib/course.js');
const reviewsPage = require('./lib/reviews-page.js');
const { COURSE_UPDATED } = require(join(ROOT, 'data/course.js'));
const { GUIDE_UPDATED } = require(join(ROOT, 'data/places.js'));
const core = require(join(ROOT, 'js/core.js'));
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
  const guideTemplate = readFileSync(join(ROOT, 'templates/guide.html'), 'utf8');
  const courseTemplate = readFileSync(join(ROOT, 'templates/course.html'), 'utf8');
  const reviewsTemplate = readFileSync(join(ROOT, 'templates/reviews.html'), 'utf8');
  const assetVersions = Object.fromEntries(VERSIONED_ASSETS
    .map((path) => [path, pages.assetVersion(readFileSync(join(ROOT, path.slice(1))))]));
  const liveStays = STAYS.map((stay) => core.mergeLive(stay, LIVE));
  for (const lang of LANGS) {
    const guidePreview = guide.guidePreview(lang);
    writeFile(pages.pageFile(lang), pages.renderPage({ lang, template, site: SITE, staysData: STAYS, live: LIVE, guidePreview, reviewsLink: guide.reviewsLink(lang, liveStays, 'btn btn--outline'), assetVersions }));
    writeFile(pages.pageFile(lang, pages.GUIDE_PATHS), guide.renderGuide({ lang, template: guideTemplate, site: SITE, stays: liveStays, assetVersions }));
    writeFile(pages.pageFile(lang, pages.COURSE_PATHS), course.renderCourse({ lang, template: courseTemplate, site: SITE, stays: liveStays, assetVersions }));
    writeFile(pages.pageFile(lang, pages.REVIEWS_PATHS), reviewsPage.renderReviews({ lang, template: reviewsTemplate, site: SITE, stays: liveStays, updatedAt: LIVE.updatedAt, assetVersions }));
  }
  const lastmod = String(LIVE.updatedAt || new Date().toISOString()).slice(0, 10);
  writeFile('sitemap.xml', pages.sitemap(lastmod, GUIDE_UPDATED, COURSE_UPDATED, lastmod));
  writeFile('robots.txt', pages.robots());
  writeFile('llms.txt', guide.llmsText(SITE, STAYS, [...reviewsPage.llmsLines(liveStays), '', ...course.llmsLines()]));
}

try {
  main();
} catch (err) {
  console.error(`build failed: ${err.message}`);
  process.exitCode = 1;
}
