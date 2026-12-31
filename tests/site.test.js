'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { LANGS, MESSAGES } = require('../js/i18n.js');
const { STAYS, SITE } = require('../js/stays.js');
const core = require('../js/core.js');
const { LIVE } = require('../js/live-data.js');

const AIRBNB_URL = /^https:\/\/(www\.)?airbnb\.[a-z.]+\/(rooms\/\d+|h\/[\w-]+)$/;

test('every language defines exactly the same message keys as Korean', () => {
  const baseKeys = Object.keys(MESSAGES.ko).sort();
  for (const lang of LANGS) {
    assert.deepEqual(Object.keys(MESSAGES[lang]).sort(), baseKeys, `keys differ for ${lang}`);
  }
});

test('no message is empty in any language', () => {
  for (const lang of LANGS) {
    for (const [key, value] of Object.entries(MESSAGES[lang])) {
      assert.ok(typeof value === 'string' && value.trim() !== '', `${lang}.${key} is empty`);
    }
  }
});

test('resolveLang maps browser locales to supported languages', () => {
  assert.equal(core.resolveLang('ko-KR'), 'ko');
  assert.equal(core.resolveLang('en-US'), 'en');
  assert.equal(core.resolveLang('zh-CN'), 'zh-Hans');
  assert.equal(core.resolveLang('zh-SG'), 'zh-Hans');
  assert.equal(core.resolveLang('zh-TW'), 'zh-Hant');
  assert.equal(core.resolveLang('zh-HK'), 'zh-Hant');
  assert.equal(core.resolveLang('zh-Hant-TW'), 'zh-Hant');
  assert.equal(core.resolveLang('ja-JP'), 'en');
  assert.equal(core.resolveLang(''), 'en');
  assert.equal(core.resolveLang(undefined), 'en');
});

test('format fills {placeholders} without touching unknown ones', () => {
  assert.equal(core.format('Up to {n} guests', { n: 4 }), 'Up to 4 guests');
  assert.equal(core.format('{a} and {b}', { a: 1 }), '1 and {b}');
});

test('escapeHtml neutralises markup in data text', () => {
  assert.equal(core.escapeHtml('<b>"x" & \'y\'</b>'), '&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;');
});

test('pickText falls back to Korean, then English, then the first available text', () => {
  assert.equal(core.pickText({ ko: '가', en: 'A' }, 'zh-Hans'), '가');
  assert.equal(core.pickText({ en: 'A' }, 'zh-Hans'), 'A');
  assert.equal(core.pickText({ ja: 'あ' }, 'ko'), 'あ');
  assert.equal(core.pickText({ en: 'A', 'zh-Hant': '甲' }, 'zh-Hant'), '甲');
  assert.equal(core.pickText(undefined, 'ko'), '');
});

test('mapLinks builds encoded Google, Naver and Kakao links from a search query', () => {
  const links = core.mapLinks({ query: '서울 종로구 1' });
  assert.ok(links.google.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.ok(links.naver.startsWith('https://map.naver.com/p/search/'));
  assert.ok(links.kakao.startsWith('https://map.kakao.com/link/search/'));
  assert.ok(links.embed.includes('output=embed'));
  assert.ok(!links.naver.includes(' '));
});

test('there are two stays with unique ids and complete multilingual text', () => {
  assert.equal(STAYS.length, 2);
  assert.equal(new Set(STAYS.map((s) => s.id)).size, STAYS.length);
  for (const stay of STAYS) {
    assert.ok(stay.name, `${stay.id} has no name`);
    assert.ok(Number.isInteger(stay.number), `${stay.id} has no number`);
    for (const lang of LANGS) {
      assert.ok(stay.summary[lang], `${stay.id} summary missing ${lang}`);
      assert.match(stay.summary[lang], /(올레길|Olle Trail|偶来小路|偶來小路).*1|1.*(올레길|Olle Trail|偶来小路|偶來小路)/, `${stay.id} mentions the Olle Trail in ${lang}`);
      assert.ok(stay.theme[lang].includes(`#${stay.number}`), `${stay.id} theme missing ${lang}`);
    }
  }
});

test('each stay links to its own Airbnb listing', () => {
  for (const stay of STAYS) {
    assert.match(stay.airbnbUrl, AIRBNB_URL, `${stay.id}: bad Airbnb URL`);
  }
  assert.equal(new Set(STAYS.map((s) => s.airbnbUrl)).size, STAYS.length);
});

test('live data has rating, review count and 5-star reviews in every language for each stay', () => {
  assert.match(LIVE.updatedAt, /^\d{4}-\d{2}-\d{2}T/);
  for (const stay of STAYS) {
    const live = LIVE.stays[stay.id];
    assert.ok(live, `${stay.id} missing from live data`);
    assert.ok(live.rating > 0 && live.rating <= 5);
    assert.ok(Number.isInteger(live.reviewCount));
    for (const review of live.reviews) {
      assert.equal(review.rating, 5, `${stay.id}: only 5-star reviews are shown`);
      for (const lang of LANGS) assert.ok(review.text[lang], `${stay.id}/${review.author}: lacks ${lang}`);
    }
  }
});

test('mergeLive overlays live rating and reviews without changing the stay', () => {
  const stay = { id: 'x', name: 'x', rating: 1 };
  const merged = core.mergeLive(stay, { stays: { x: { rating: 4.9, reviewCount: 10, reviews: [] } } });
  assert.deepEqual(merged, { id: 'x', name: 'x', rating: 4.9, reviewCount: 10, reviews: [] });
  assert.equal(stay.rating, 1);
  assert.deepEqual(core.mergeLive(stay, { stays: {} }), { id: 'x', name: 'x', rating: 1, reviews: [] });
});

test('mapLinks uses coordinates when there is no exact address', () => {
  const links = core.mapLinks({ query: '제주', lat: 33.5452, lng: 126.6428, label: '소제목스테이' });
  assert.equal(links.google, 'https://www.google.com/maps/search/?api=1&query=33.5452%2C126.6428');
  assert.ok(links.kakao.startsWith('https://map.kakao.com/link/map/'));
  assert.ok(links.kakao.endsWith(',33.5452,126.6428'));
  assert.ok(links.embed.includes('33.5452,126.6428'));
  assert.ok(links.naver.startsWith('https://map.naver.com/p/search/'));
});

test('mapLinks prefers an exact address over coordinates', () => {
  const links = core.mapLinks({ query: '제주', address: '제주시 조천읍 1', lat: 33.5, lng: 126.6 });
  assert.ok(links.google.endsWith(encodeURIComponent('제주시 조천읍 1')));
  assert.ok(links.kakao.startsWith('https://map.kakao.com/link/search/'));
});

test('translationNote says which language a review was translated from', () => {
  const review = { originalLang: 'zh-Hant', text: { 'zh-Hant': '好', en: 'Good', ko: '好' } };
  assert.equal(core.translationNote(review, 'zh-Hant'), null);
  assert.deepEqual(core.translationNote(review, 'en'), { from: 'zh-Hant' });
  assert.equal(core.translationNote(review, 'ko'), null, 'untranslated text is shown as the original');
});

test('the two stays share one location with coordinates and nearby places in every language', () => {
  const loc = SITE.location;
  assert.equal(typeof loc.lat, 'number');
  assert.equal(typeof loc.lng, 'number');
  assert.ok(loc.nearby.length > 0);
  for (const place of loc.nearby) {
    for (const lang of LANGS) assert.ok(place.text[lang], `nearby text missing ${lang}`);
  }
  for (const stay of STAYS) assert.equal(stay.location, undefined, `${stay.id} should use the shared location`);
});

test('every feature has an icon and text in every language', () => {
  const icons = require('../js/icons.js').ICONS;
  for (const feature of SITE.features) {
    assert.ok(icons[feature.icon], `missing icon ${feature.icon}`);
    for (const lang of LANGS) assert.ok(feature.title[lang], `feature ${feature.icon} missing ${lang}`);
  }
});

test('airbnbLink opens the listing in the visitor\'s language', () => {
  const stay = { airbnbUrl: 'https://www.airbnb.co.kr/h/x', roomId: '123' };
  assert.equal(core.airbnbLink(stay, 'ko'), 'https://www.airbnb.co.kr/h/x');
  assert.equal(core.airbnbLink(stay, 'en'), 'https://www.airbnb.com/rooms/123');
  assert.equal(core.airbnbLink(stay, 'zh-Hans'), 'https://www.airbnb.com/rooms/123?locale=zh');
  assert.equal(core.airbnbLink(stay, 'zh-Hant'), 'https://www.airbnb.com/rooms/123?locale=zh-TW');
  assert.equal(core.airbnbLink({ airbnbUrl: 'https://www.airbnb.co.kr/h/x' }, 'en'), 'https://www.airbnb.co.kr/h/x');
});

test('formatMonth writes a year-month in the visitor\'s language', () => {
  assert.equal(core.formatMonth('2026-11', 'ko'), '2026년 11월');
  assert.equal(core.formatMonth('2026-11', 'en'), 'November 2026');
  assert.equal(core.formatMonth('2026-11', 'zh-Hans'), '2026年11月');
  assert.equal(core.formatMonth('bad', 'en'), 'bad');
});

test('there is no "book only on Airbnb" notice', () => {
  for (const lang of LANGS) {
    assert.equal(MESSAGES[lang]['badge.onlyAirbnb'], undefined);
    assert.equal(MESSAGES[lang]['stay.onlyAirbnb'], undefined);
  }
});

test('the KakaoTalk channel link is set and labelled in every language', () => {
  assert.equal(SITE.kakaoChannel, 'https://pf.kakao.com/_QbExhxj');
  for (const lang of LANGS) assert.ok(MESSAGES[lang]['contact.kakao']);
});

test('display text says Hamdeok, not Jocheon (the legal address and licence keep Jocheon-eup)', () => {
  for (const lang of LANGS) {
    for (const key of ['hero.eyebrow', 'stay.area', 'meta.title']) {
      assert.doesNotMatch(MESSAGES[lang][key], /조천|Jocheon|朝天/, `${lang}.${key}`);
    }
    assert.doesNotMatch(SITE.location.area[lang], /조천|Jocheon|朝天/);
  }
});

test('site settings point at the Instagram account', () => {
  assert.equal(SITE.instagram, 'sozemok_stay');
});

test('stay cards are titled with the localized stay name, number and tagline', () => {
  assert.deepEqual(STAYS.map((s) => s.number), [1, 2]);
  for (const lang of LANGS) {
    assert.ok(MESSAGES[lang]['stay.name'].includes('{n}'), `${lang} stay.name has no number slot`);
    assert.ok(MESSAGES[lang]['stay.tagline'], `${lang} has no stay.tagline`);
  }
  assert.equal(MESSAGES.ko['stay.name'], '소제목스테이 #{n}');
  assert.equal(MESSAGES.ko['stay.tagline'], '프라이빗 마당・루프탑 스파・목공예 체험');
});

test('the Airbnb booking and all-reviews buttons carry the Airbnb mark', () => {
  const icons = require('../js/icons.js').ICONS;
  assert.ok(icons.airbnb, 'missing airbnb icon');
  const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/render.js'), 'utf8');
  assert.match(source, /icon\('airbnb'\) \+ fill\(t, 'stay\.book'/);
  assert.match(source, /icon\('airbnb'\) \+ fill\(t, 'reviews\.all'/);
});

test('link previews default to the Korean title and description in the page source', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const pages = require('../scripts/lib/pages.js');
  const template = fs.readFileSync(path.join(__dirname, '../templates/page.html'), 'utf8');
  const html = pages.renderPage({ lang: 'ko', template, site: SITE, staysData: STAYS, live: require('../js/live-data.js').LIVE });
  const meta = (prop) => (html.match(new RegExp('<meta property="' + prop + '" content="([^"]*)"')) || [])[1];
  assert.equal(meta('og:title'), MESSAGES.ko['meta.title']);
  assert.equal(meta('og:description'), MESSAGES.ko['meta.description']);
  assert.equal(meta('og:locale'), 'ko_KR');
});

test('the top brand name is localized', () => {
  assert.equal(MESSAGES.ko['brand.name'] + MESSAGES.ko['brand.suffix'], '소제목스테이');
  assert.equal(MESSAGES.en['brand.name'] + MESSAGES.en['brand.suffix'], 'Sozemok Stay');
  assert.ok(MESSAGES['zh-Hans']['brand.name'].includes('小济木'));
  assert.ok(MESSAGES['zh-Hant']['brand.name'].includes('小濟木'));
});

test('the host section carries the full Airbnb host profile in every language', () => {
  const host = SITE.host;
  assert.equal(host.reviewCount, 1205);
  assert.equal(host.rating, undefined, 'host rating is not shown');
  assert.equal(host.years, 12);
  for (const lang of LANGS) {
    assert.equal(host.bio[lang].split('\n\n').length, 3, `${lang} bio should have 3 paragraphs`);
    for (const fact of host.facts) assert.ok(fact.value[lang], `${fact.key} missing ${lang}`);
    assert.equal(host.interests[lang].length, 7, `${lang} interests`);
    for (const key of ['host.reviews', 'host.interests', 'host.verified']) {
      assert.ok(MESSAGES[lang][key], `${lang} missing ${key}`);
    }
    for (const fact of host.facts) assert.ok(MESSAGES[lang]['host.fact.' + fact.key], `${lang} missing label for ${fact.key}`);
  }
  assert.ok(host.bio.ko.includes('일상다반 목공예 클래스'));
  assert.ok(host.bio.ko.includes('25개 넘는 해외 도시'));
});

test('linkText links [label](https://...) safely and plainText spells the address out', () => {
  const text = '<b> [#1 page](https://www.airbnb.com/rooms/1) @sozemok';
  const html = core.linkText(text);
  assert.ok(html.startsWith('&lt;b&gt; <a class="link" href="https://www.airbnb.com/rooms/1"'));
  assert.ok(html.includes('>#1 page</a>') && html.includes('instagram.com/sozemok/'));
  assert.equal(core.plainText(text), '<b> #1 page (https://www.airbnb.com/rooms/1) @sozemok');
  assert.ok(!core.linkText('[x](javascript:alert(1))').includes('<a'));
});

test('linkHandles escapes text and turns @handles into Instagram links', () => {
  assert.equal(
    core.linkHandles('공방(@sozemok)의 <b>체험</b>'),
    '공방(<a class="link" href="https://www.instagram.com/sozemok/" target="_blank" rel="noopener">@sozemok</a>)의 &lt;b&gt;체험&lt;/b&gt;'
  );
  assert.equal(core.linkHandles('no handle here'), 'no handle here');
  for (const lang of LANGS) assert.ok(MESSAGES[lang]['hero.lead'].includes('@sozemok'), `${lang} lead names @sozemok`);
});
