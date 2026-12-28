'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const course = require('../scripts/lib/course.js');
const guide = require('../scripts/lib/guide.js');
const pages = require('../scripts/lib/pages.js');
const { EXTRA_PLACES, WHEN, COURSE_DAYS, COURSE_TIPS, COURSE_TEXT } = require('../data/course.js');
const { LANGS } = require('../js/i18n.js');
const { LIVE } = require('../js/live-data.js');
const { STAYS, SITE } = require('../js/stays.js');

const template = fs.readFileSync(path.join(__dirname, '../templates/course.html'), 'utf8');
const build = (lang) => course.renderCourse({ lang, template, site: SITE, stays: STAYS });
const STEPS = COURSE_DAYS.flatMap((day) => day.steps);
const STOPS = STEPS.flatMap((step) => step.places || []);

test('every course text exists in every language', () => {
  const texts = [...Object.values(COURSE_TEXT), ...Object.values(WHEN), ...COURSE_DAYS.map((day) => day.title),
    ...STEPS.filter((step) => step.stay).map((step) => step.stay), ...COURSE_TIPS.flatMap((tip) => [tip.title, tip.text]),
    ...EXTRA_PLACES.flatMap((place) => [place.name, place.text])];
  for (const text of texts) for (const lang of LANGS) assert.ok(text[lang], `${text.ko} ${lang}`);
});

test('course pages show three days, every stop with its maps, and the stay', () => {
  for (const lang of LANGS) {
    const html = build(lang);
    assert.equal((html.match(/id="day-\d"/g) || []).length, 3);
    assert.equal((html.match(/href="https:\/\/map\.kakao\.com/g) || []).length, STOPS.length);
    for (const n of [1, 2]) assert.match(html, new RegExp(`data-track="book" data-stay="${n}"`));
    assert.ok(html.includes(`rel="canonical" href="${pages.pageUrl(lang, pages.COURSE_PATHS)}"`));
    assert.doesNotMatch(html, /\{\{|undefined|\{[a-h]\}|null/);
  }
});

test('structured data lists the stops of the trip', () => {
  const json = JSON.parse(build('ko').match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  const trip = json['@graph'].find((node) => node['@type'] === 'TouristTrip');
  assert.equal(trip.itinerary.itemListElement.length, STOPS.length);
});

test('page titles fit in search results and every image is described', () => {
  const MAX_TITLE = 65;
  const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  for (const lang of LANGS) {
    const home = pages.renderPage({ lang, template: read('templates/page.html'), site: SITE, staysData: STAYS, live: LIVE, guidePreview: '' });
    const guidePage = guide.renderGuide({ lang, template: read('templates/guide.html'), site: SITE, stays: STAYS });
    for (const html of [home, guidePage, build(lang)]) {
      const title = html.match(/<title>(.*?)<\/title>/)[1].replace(/&amp;/g, '&');
      assert.ok(title.length <= MAX_TITLE, `${title} (${title.length})`);
      for (const img of html.match(/<img\b[^>]*>/g) || []) assert.match(img, / alt="[^"]+"/);
    }
  }
});

test('the home preview, sitemap and llms.txt lead to the course', () => {
  for (const lang of LANGS) {
    const url = pages.pageUrl(lang, pages.COURSE_PATHS);
    assert.ok(guide.guidePreview(lang).includes(`href="${pages.COURSE_PATHS[lang]}"`));
    assert.ok(pages.sitemap('2026-01-01', '2026-01-01', '2026-01-01').includes(`<loc>${url}</loc>`));
    assert.ok(guide.llmsText(SITE, STAYS, course.llmsLines()).includes(url));
  }
});
