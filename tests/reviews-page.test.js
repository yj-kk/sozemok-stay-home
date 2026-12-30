'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = require('../scripts/lib/reviews-page.js');
const pages = require('../scripts/lib/pages.js');
const guide = require('../scripts/lib/guide.js');
const core = require('../js/core.js');
const { READ, THEME_GROUPS, THEMES, REVIEWS_FAQ, REVIEWS_TEXT } = require('../data/reviews-text.js');
const { LANGS } = require('../js/i18n.js');
const { LIVE } = require('../js/live-data.js');
const { STAYS, SITE } = require('../js/stays.js');

const ROOT = path.join(__dirname, '..');
const template = fs.readFileSync(path.join(ROOT, 'templates/reviews.html'), 'utf8');
const stays = STAYS.map((stay) => core.mergeLive(stay, LIVE));
const build = (lang) => page.renderReviews({ lang, template, site: SITE, stays, updatedAt: LIVE.updatedAt });

test('every review page text exists in every language and counts are possible', () => {
  const texts = [...Object.values(REVIEWS_TEXT), ...THEME_GROUPS.map((group) => group.title), ...THEMES.flatMap((theme) => [theme.title, theme.text]), ...REVIEWS_FAQ.flatMap((item) => [item.q, item.a])];
  for (const text of texts) for (const lang of LANGS) assert.ok(text[lang], `${text.ko} ${lang}`);
  for (const theme of THEMES) assert.ok(theme.count > 0 && theme.count <= READ.total, theme.id);
  assert.ok(READ.five <= READ.total);
  assert.equal(new Set(THEMES.map((theme) => theme.id)).size, THEMES.length);
});

test('the page shows live ratings, every theme, the latest reviews and both booking links', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    assert.doesNotMatch(html, /\{\{|\{(n|sum|total|five|percent|count|month|stay|rating\d|count\d|host|clean|again|family|parents|kids|screen|spa|ev)\}|undefined/, lang);
    for (const theme of THEMES) assert.ok(html.includes(core.escapeHtml(theme.title[lang])), `${lang} ${theme.id}`);
    assert.equal((html.match(/class="review"/g) || []).length, stays.reduce((sum, stay) => sum + stay.reviews.length, 0));
    for (const stay of stays) {
      assert.ok(html.includes(`<strong>★ ${stay.rating.toFixed(2)}</strong>`));
      assert.ok(html.includes(`data-track="book" data-stay="${stay.number}"`));
      assert.ok(html.includes(`data-track="reviews" data-stay="${stay.number}"`));
    }
    assert.ok(html.match(/<title>([^<]*)/)[1].length <= 65, lang);
  }
});

test('every kind of page writes out both short Airbnb addresses, in its text and structured data', () => {
  for (const lang of LANGS) for (const paths of [pages.PAGE_PATHS, pages.GUIDE_PATHS, pages.COURSE_PATHS, pages.REVIEWS_PATHS]) {
    const html = fs.readFileSync(path.join(ROOT, pages.pageFile(lang, paths)), 'utf8');
    for (const stay of STAYS) {
      assert.equal(stay.shortUrl, `https://www.airbnb.com/h/sozemok${stay.number}`);
      assert.ok(html.includes(`>www.airbnb.com/h/sozemok${stay.number}</a>`), `${paths[lang]} text`);
      assert.ok(html.includes(`"${stay.shortUrl}"`), `${paths[lang]} data`);
    }
  }
});

test('no review stars are marked up for search engines, as Google does not allow it here', () => {
  const [, json] = build('en').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.doesNotMatch(json, /aggregateRating|"Review"|reviewRating/);
  const types = JSON.parse(json)['@graph'].map((item) => item['@type']);
  assert.deepEqual(types, ['WebPage', 'BreadcrumbList', 'FAQPage', 'LodgingBusiness']);
});

test('the total is rounded down so "or more" is always true', () => {
  const total = (a, b) => guide.reviewTotal([{ reviewCount: a }, { reviewCount: b }]);
  assert.equal(total(384, 317), 700);
  assert.equal(total(384, 316), 700);
  assert.equal(total(400, 349), 700);
  assert.equal(total(400, 350), 750);
});

test('a stay without a rating stops the build instead of publishing an empty number', () => {
  assert.throws(() => page.numbers([{ ...stays[0], rating: null }]), /no rating/);
});

test('the review page is linked, listed for search engines and published', () => {
  for (const lang of LANGS) {
    assert.ok(guide.reviewsLink(lang, stays).includes(`href="${pages.REVIEWS_PATHS[lang]}"`));
    assert.ok(fs.readFileSync(path.join(ROOT, pages.pageFile(lang)), 'utf8').includes(`href="${pages.REVIEWS_PATHS[lang]}"`), `${lang} home`);
    assert.ok(pages.sitemap('2026-01-01', null, null, '2026-01-01').includes(`<loc>${pages.pageUrl(lang, pages.REVIEWS_PATHS)}</loc>`));
  }
  assert.match(page.llmsLines(stays).join('\n'), /\d+\+ Airbnb reviews/);
  const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
  assert.match(workflow, /cp -R [^\n]*\breviews\b/);
  assert.match(workflow, /git add [^\n]*\breviews\b/);
});
