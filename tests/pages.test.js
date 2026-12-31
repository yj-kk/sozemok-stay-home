'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const pages = require('../scripts/lib/pages.js');
const { LANGS } = require('../js/i18n.js');
const { SITE, STAYS } = require('../js/stays.js');
const { LIVE } = require('../js/live-data.js');

const TEMPLATE = fs.readFileSync(path.join(__dirname, '../templates/page.html'), 'utf8');

function build(lang) {
  return pages.renderPage({ lang, template: TEMPLATE, site: SITE, staysData: STAYS, live: LIVE });
}

function jsonLd(html) {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'page has JSON-LD');
  return JSON.parse(match[1]);
}

test('every language gets its own page path', () => {
  assert.deepEqual(Object.keys(pages.PAGE_PATHS), LANGS);
  assert.equal(pages.pageFile('ko'), 'index.html');
  assert.equal(pages.pageFile('en'), 'en/index.html');
  assert.equal(pages.pageFile('zh-Hant'), 'zh-hant/index.html');
});

test('each page is fully rendered in its language with no leftover tokens', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    assert.match(html, new RegExp(`<html lang="${lang}" data-page-lang="${lang}" data-click-log="[^"]*">`));
    assert.doesNotMatch(html, /\{\{[^}]*\}\}/, `${lang} has an unfilled token`);
    assert.ok(html.includes('class="stay"'), `${lang} has stay cards in the HTML`);
    assert.ok(html.includes('class="faq__item"'), `${lang} has the FAQ in the HTML`);
    assert.ok(html.includes('host-bio'), `${lang} has the host profile in the HTML`);
  }
  assert.ok(build('en').includes('Sozemok Stay #1'));
  assert.ok(build('zh-Hant').includes('小濟木民宿 #1'));
});

test('each page points to itself and to every other language', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    assert.ok(html.includes(`<link rel="canonical" href="${pages.pageUrl(lang)}">`), `${lang} canonical`);
    for (const code of LANGS) {
      assert.ok(html.includes(`hreflang="${code}" href="${pages.pageUrl(code)}"`), `${lang} links ${code}`);
    }
    assert.ok(html.includes('hreflang="x-default" href="https://www.sozemokstay.com/"'));
    assert.ok(html.includes(`<meta property="og:url" content="${pages.pageUrl(lang)}">`));
    assert.match(html, /<meta property="og:image" content="https:\/\/a0\.muscache\.com\/[^"]+im_w=1200">/);
  }
});

test('structured data describes the place and its FAQ in the page language', () => {
  const data = jsonLd(build('en'));
  const [lodging, faq] = data['@graph'];
  assert.equal(lodging['@type'], 'LodgingBusiness');
  assert.equal(lodging.name, 'Sozemok Stay');
  assert.equal(lodging.address.streetAddress, SITE.location.addressEn);
  assert.equal(lodging.geo.latitude, SITE.location.lat);
  assert.equal(lodging.containsPlace.length, 2);
  assert.equal(lodging.containsPlace[0].occupancy.maxValue, 4);
  assert.ok(lodging.sameAs.includes('https://www.instagram.com/sozemok_stay/'));
  assert.equal(lodging.aggregateRating, undefined, 'no self-reported star rating');
  assert.equal(faq['@type'], 'FAQPage');
  assert.equal(faq.mainEntity.length, SITE.faq.length);
  assert.equal(jsonLd(build('ko'))['@graph'][0].address.streetAddress, SITE.location.address);
});

test('JSON-LD in the page cannot close its script tag early', () => {
  const site = { ...SITE, faq: [{ q: { en: 'a</script><b>' }, a: { en: 'b' } }] };
  const html = pages.renderPage({ lang: 'en', template: TEMPLATE, site, staysData: STAYS, live: LIVE });
  const head = html.slice(0, html.indexOf('</head>'));
  assert.equal((head.match(/<\/script>/g) || []).length, 1);
  assert.ok(jsonLd(html)['@graph'][1].mainEntity[0].name.includes('</script>'));
});

test('fillTemplate escapes messages and refuses unknown tokens', () => {
  const t = (key) => ({ a: '<b>', b: 'see @sozemok' }[key]);
  assert.equal(pages.fillTemplate('{{t:a}}|{{x}}', { x: 'ok' }, t), '&lt;b&gt;|ok');
  assert.match(pages.fillTemplate('{{links:b}}', {}, t), /href="https:\/\/www\.instagram\.com\/sozemok\/"/);
  assert.throws(() => pages.fillTemplate('{{missing}}', {}, t), /missing/);
});

test('check-in times and beds are given to search engines and match the stays', () => {
  const html = build('ko');
  const [lodging] = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph'];
  assert.equal(lodging.checkinTime, '16:00');
  assert.equal(lodging.checkoutTime, '10:00');
  for (const [i, stay] of STAYS.entries()) {
    const beds = lodging.containsPlace[i].bed;
    assert.equal(beds.reduce((sum, bed) => sum + bed.numberOfBeds, 0), stay.specs.beds);
  }
});

test('each stay is tied to its own indexed Airbnb page in every language', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    const [lodging, faq] = jsonLd(html)['@graph'];
    for (const [i, stay] of STAYS.entries()) {
      const page = `https://www.airbnb.com/rooms/${stay.roomId}`;
      assert.equal(lodging.containsPlace[i].url, page);
      assert.ok(html.includes(`<a class="link" href="${page}"`), `${lang} FAQ links to #${stay.number}`);
      assert.ok(JSON.stringify(faq).includes(`#${stay.number}`) && JSON.stringify(faq).includes(`(${page})`));
      assert.match(html, new RegExp(`data-track="book" data-stay="${stay.number}">.*?#${stay.number}[^<]*</a>`));
    }
  }
});

test('the stay is at 87-43; 87-41 is only ever named as the studio next door', () => {
  assert.match(SITE.location.address, /87-43$/);
  assert.match(SITE.location.addressEn, /^87-43 /);
  for (const lang of LANGS) assert.ok(jsonLd(build(lang))['@graph'][0].address.streetAddress.includes('87-43'));
});

test('every FAQ entry is answered in every language', () => {
  assert.ok(SITE.faq.length >= 5);
  for (const item of SITE.faq) {
    for (const lang of LANGS) {
      assert.ok(item.q[lang] && item.a[lang], `FAQ "${item.q.ko}" missing ${lang}`);
    }
  }
});

test('sitemap lists every page with its language alternates, and robots.txt points to it', () => {
  const xml = pages.sitemap('2026-12-06');
  for (const lang of LANGS) assert.ok(xml.includes(`<loc>${pages.pageUrl(lang)}</loc>`));
  assert.equal((xml.match(/<lastmod>2026-12-06<\/lastmod>/g) || []).length, LANGS.length);
  assert.equal((xml.match(/xhtml:link/g) || []).length, LANGS.length * LANGS.length);
  const robots = pages.robots();
  assert.match(robots, /User-agent: \*\nAllow: \//);
  assert.match(robots, /Sitemap: https:\/\/www\.sozemokstay\.com\/sitemap\.xml/);
});

test('versionAssets adds a version to known style and script links only', () => {
  const html = '<link rel="stylesheet" href="/css/style.css"><script src="/js/app.js"></script><script src="/js/other.js"></script><a href="/en/">en</a>';
  const out = pages.versionAssets(html, { '/css/style.css': 'abc123', '/js/app.js': 'def456' });
  assert.match(out, /href="\/css\/style\.css\?v=abc123"/);
  assert.match(out, /src="\/js\/app\.js\?v=def456"/);
  assert.match(out, /src="\/js\/other\.js"/);
  assert.match(out, /href="\/en\/"/);
});

test('renderPage versions the page assets when given versions', () => {
  const html = pages.renderPage({ lang: 'ko', template: TEMPLATE, site: SITE, staysData: STAYS, live: LIVE,
    assetVersions: { '/css/style.css': 'v1', '/js/core.js': 'v2', '/js/i18n.js': 'v3', '/js/app.js': 'v4' } });
  assert.match(html, /href="\/css\/style\.css\?v=v1"/);
  assert.match(html, /src="\/js\/app\.js\?v=v4"/);
});

test('assetVersion is a short fingerprint that changes with the content', () => {
  const a = pages.assetVersion('body { color: red; }');
  assert.match(a, /^[0-9a-f]{10}$/);
  assert.equal(a, pages.assetVersion('body { color: red; }'));
  assert.notEqual(a, pages.assetVersion('body { color: blue; }'));
});

test('the Instagram button uses the colour Instagram app icon', () => {
  const html = build('ko');
  const button = html.match(/<a class="btn btn--dark"[^>]*instagram\.com[\s\S]*?<\/a>/)[0];
  assert.match(button, /class="icon icon--app"/);
  assert.match(button, /<radialGradient id="ig-app-gradient"/);
  assert.equal((html.match(/id="ig-app-gradient"/g) || []).length, 1, 'gradient id is unique on the page');
});

test('phones get both stays side by side', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    const compare = html.match(/<ul class="compare">[\s\S]*?<\/ul>/)[0];
    assert.ok(html.indexOf(compare) < html.indexOf('class="stay"'), `${lang} compares before the details`);
    for (const stay of STAYS) {
      assert.ok(compare.includes(stay.theme[lang]), `${lang} compare shows the theme of #${stay.number}`);
      assert.ok(compare.includes(`href="#${stay.id}"`));
      assert.match(compare, new RegExp(`data-track="book" data-stay="${stay.number}"`));
    }
    assert.match(html, /<p class="together"><strong>[^<]*#1[^<]*#2[^<]*<\/strong>/);
  }
});

test('overseas home pages use the words travellers search for in the title, description and body', () => {
  const words = {
    en: { title: ['Jeju', 'Hamdeok'], body: ['families with kids', 'rental car', 'Where should I stay in east Jeju', 'Olle Trail Route 19'] },
    'zh-Hans': { title: ['济州岛', '包栋民宿'], body: ['亲子', '自驾', '济州岛东部', '偶来小路19号'] },
    'zh-Hant': { title: ['濟州島', '包棟民宿'], body: ['親子', '自駕', '濟州島東部', '偶來小路19號'] }
  };
  for (const [lang, { title, body }] of Object.entries(words)) {
    const html = build(lang);
    const pageTitle = html.match(/<title>([^<]*)<\/title>/)[1];
    const pageBody = html.slice(html.indexOf('<body'));
    for (const word of title) assert.ok(pageTitle.includes(word), `${lang} title has ${word}`);
    for (const word of body) assert.ok(pageBody.includes(word), `${lang} page has ${word}`);
  }
});

test('reviewer photos are the square profile size that Airbnb serves', () => {
  const photos = [...build('ko').matchAll(/<span class="avatar"[^>]*><img src="[^"?]+\?([^"]+)"/g)].map((m) => m[1]);
  assert.ok(photos.length > 0);
  assert.deepEqual([...new Set(photos)], ['aki_policy=profile_x_medium']);
});
