'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const sheet = require('../tools/click-log/Code.gs');
const core = require('../js/core.js');
const render = require('../js/render.js');
const pages = require('../scripts/lib/pages.js');
const { STAYS, SITE } = require('../js/stays.js');
const { LIVE } = require('../js/live-data.js');

test('the sheet accepts only known stays, languages and buttons', () => {
  assert.deepEqual(sheet.parseClick('{"stay":"1","lang":"zh-Hant","button":"book"}'),
    { stay: '1', lang: 'zh-Hant', button: 'book', test: false });
  assert.equal(sheet.parseClick('{"stay":"3","lang":"ko","button":"book"}'), null);
  assert.equal(sheet.parseClick('{"stay":"1","lang":"fr","button":"book"}'), null);
  assert.equal(sheet.parseClick('{"stay":"1","lang":"ko","button":"buy"}'), null);
  assert.equal(sheet.parseClick('not json'), null);
  assert.equal(sheet.parseClick(undefined), null);
  assert.equal(sheet.parseClick('{"stay":"2","lang":"en","button":"reviews","test":true}').test, true);
});

test('clickMessage builds the message the sheet expects, or null for unknown links', () => {
  assert.equal(core.clickMessage({ stay: '2', track: 'reviews' }, 'en'), '{"stay":"2","lang":"en","button":"reviews"}');
  assert.equal(core.clickMessage({ stay: '', track: 'book' }, 'ko'), null);
  assert.equal(core.clickMessage({ stay: '1', track: '' }, 'ko'), null);
});

test('every language the site has is one the sheet accepts', () => {
  for (const lang of Object.keys(pages.PAGE_PATHS)) assert.ok(sheet.LANGS[lang], lang);
  for (const stay of STAYS) assert.ok(sheet.STAYS[String(stay.number)], stay.id);
});

test('stay cards mark both Airbnb buttons for click counting', () => {
  const t = pages.translator('ko');
  const html = render.stayCard(core.mergeLive(STAYS[0], LIVE), 'ko', t, LIVE.updatedAt);
  assert.match(html, /class="btn btn--brand btn--block" href="[^"]+" target="_blank" rel="noopener" data-track="book" data-stay="1"/);
  assert.match(html, /class="btn btn--outline btn--block" href="[^"]+" target="_blank" rel="noopener" data-track="reviews" data-stay="1"/);
});

test('pages carry the click log address from the site settings', () => {
  const template = fs.readFileSync(path.join(__dirname, '../templates/page.html'), 'utf8');
  const site = { ...SITE, clickLogUrl: 'https://script.google.com/macros/s/abc/exec' };
  const html = pages.renderPage({ lang: 'en', template, site, staysData: STAYS, live: LIVE });
  assert.match(html, /<html lang="en" data-page-lang="en" data-click-log="https:\/\/script\.google\.com\/macros\/s\/abc\/exec">/);
});
