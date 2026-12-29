'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const guide = require('../scripts/lib/guide.js');
const pages = require('../scripts/lib/pages.js');
const { PLACE_GROUPS, GUIDE_UPDATED } = require('../data/places.js');
const { GUIDE_TEXT } = require('../data/guide-text.js');
const { GUIDE_FAQ } = require('../data/guide-faq.js');
const { LANGS } = require('../js/i18n.js');
const { STAYS, SITE } = require('../js/stays.js');
const { LIVE } = require('../js/live-data.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const ALL = PLACE_GROUPS.flatMap((group) => group.places);
const build = (lang) => guide.renderGuide({ lang, template: read('templates/guide.html'), site: SITE, stays: STAYS });

test('every place has a name, a text and an area in every language, nearest first', () => {
  assert.equal(new Set(ALL.map((p) => p.name.ko)).size, ALL.length, 'no duplicates');
  for (const p of ALL) {
    for (const lang of LANGS) assert.ok(p.name[lang] && p.text[lang] && p.area[lang], `${p.name.ko} ${lang}`);
    assert.ok(p.address && Number.isInteger(p.minutes), p.name.ko);
  }
  for (const { places } of PLACE_GROUPS) {
    const minutes = places.map((p) => p.minutes);
    assert.deepEqual(minutes, [...minutes].sort((a, b) => a - b));
  }
});

test('guide wording has the same keys in every language', () => {
  const keys = Object.keys(GUIDE_TEXT.ko).sort();
  for (const lang of LANGS) assert.deepEqual(Object.keys(GUIDE_TEXT[lang]).sort(), keys, lang);
});

test('map links search by Korean name, or by address when a place has no listing', () => {
  const links = guide.placeMapLinks({ name: { ko: '함덕골목' } });
  assert.equal(links.naver, `https://map.naver.com/p/search/${encodeURIComponent('제주 함덕골목')}`);
  assert.equal(links.kakao, `https://map.kakao.com/link/search/${encodeURIComponent('제주 함덕골목')}`);
  assert.equal(links.google, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('제주 함덕골목')}`);
  assert.ok(guide.placeMapLinks({ name: { ko: 'x' }, map: '제주시 1' }).naver.endsWith(encodeURIComponent('제주시 1')));
  const renamed = guide.placeMapLinks({ name: { ko: 'x' }, search: { google: 'y' } });
  assert.ok(renamed.google.endsWith('query=y'));
  assert.ok(renamed.naver.endsWith(encodeURIComponent('제주 x')));
});

test('each guide page shows every place with all three maps, their icons and no photos', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    assert.doesNotMatch(html, /\{\{[^}]*\}\}|\{n\}|\{date\}|\{name\}|undefined/, lang);
    assert.equal((html.match(/class="place"/g) || []).length, ALL.length);
    assert.equal((html.match(/href="https:\/\/map\.naver\.com/g) || []).length, ALL.length);
    assert.equal((html.match(/href="https:\/\/www\.google\.com\/maps/g) || []).length, ALL.length);
    assert.equal((html.match(/href="https:\/\/map\.kakao\.com/g) || []).length, ALL.length);
    for (const map of ['naver', 'kakao', 'google']) assert.equal(html.split(`map-icon--${map}`).length - 1, ALL.length);
    assert.doesNotMatch(html, /<img/);
  }
});

test('guide pages point to themselves, their translations and the stays', () => {
  const html = build('en');
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.sozemokstay\.com\/en\/guide\/">/);
  assert.match(html, /hreflang="zh-Hant" href="https:\/\/www\.sozemokstay\.com\/zh-hant\/guide\/"/);
  assert.match(html, /hreflang="x-default" href="https:\/\/www\.sozemokstay\.com\/guide\/"/);
  assert.match(html, /href="\/en\/#sozemok-1"/);
  assert.match(html, /href="\/en\/#sozemok-2"/);
  assert.match(html, /<a href="\/guide\/" data-lang="ko"/);
});

test('guide structured data lists the places and names the stay', () => {
  const json = JSON.parse(build('ko').match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  const list = json['@graph'].find((n) => n['@type'] === 'ItemList');
  assert.equal(list.numberOfItems, ALL.length);
  assert.equal(list.itemListElement.at(-1).position, ALL.length);
  assert.equal(list.itemListElement[0].item['@type'], 'Restaurant');
  assert.ok(json['@graph'].some((n) => n['@id'] === 'https://www.sozemokstay.com/#lodging'));
  assert.ok(json['@graph'].some((n) => n['@type'] === 'BreadcrumbList'));
});

test('guide pages name the stay and link to the home page and both Airbnb listings', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    const home = pages.PAGE_PATHS[lang];
    assert.match(html, new RegExp(`<p class="lead">[^\\n]*<a href="${home}">${GUIDE_TEXT[lang].home}</a>`), lang);
    assert.ok(html.includes(`<a href="${home}">www.sozemokstay.com</a>`), lang);
    for (const n of [1, 2]) assert.match(html, new RegExp(`data-track="book" data-stay="${n}"`), lang);
    assert.match(html, /data-click-log="https:/);
  }
});

test('guide questions mention only listed places and appear on the page and in its structured data', () => {
  const names = ALL.map((p) => p.name.ko);
  for (const item of GUIDE_FAQ) {
    for (const name of item.places) assert.ok(names.includes(name) && item.a.ko.includes(name), name);
    for (const lang of LANGS) assert.ok(item.q[lang] && item.a[lang]);
  }
  const html = build('ko');
  const json = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(json['@graph'].find((n) => n['@type'] === 'FAQPage').mainEntity.length, GUIDE_FAQ.length);
  assert.equal((html.match(/class="faq__item"/g) || []).length, GUIDE_FAQ.length);
  const lodging = json['@graph'].find((n) => n['@type'] === 'LodgingBusiness');
  for (const stay of STAYS) assert.ok(lodging.sameAs.includes(stay.airbnbUrl));
});

test('llms.txt lists the stays, every page and every place', () => {
  const text = guide.llmsText(SITE, STAYS);
  for (const stay of STAYS) assert.ok(text.includes(`Book Sozemok Stay #${stay.number} on Airbnb: https://www.airbnb.com/rooms/${stay.roomId}`));
  for (const lang of LANGS) assert.ok(text.includes(pages.pageUrl(lang, pages.GUIDE_PATHS)));
  for (const p of ALL) assert.ok(text.includes(`(${p.name.ko})`), p.name.ko);
  for (const item of SITE.faq) assert.ok(text.includes(item.a.en), item.q.en);
  assert.doesNotMatch(text, /undefined|\{n\}/);
});

test('the home page links to the guide from the menu, the first screen and the location section', () => {
  for (const lang of LANGS) {
    const html = pages.renderPage({ lang, template: read('templates/page.html'), site: SITE, staysData: STAYS, live: LIVE,
      guidePreview: guide.guidePreview(lang) });
    const href = pages.GUIDE_PATHS[lang];
    assert.equal(html.split(`href="${href}"`).length - 1, 3, lang);
    assert.equal((html.match(/class="place"/g) || []).length, 6);
  }
});

test('sitemap includes the guide pages with their own date', () => {
  const xml = pages.sitemap('2026-12-06', GUIDE_UPDATED);
  assert.equal((xml.match(/<url>/g) || []).length, LANGS.length * 2);
  assert.match(xml, new RegExp(`<loc>https://www.sozemokstay.com/zh-hans/guide/</loc>\\s*<lastmod>${GUIDE_UPDATED}</lastmod>`));
});
