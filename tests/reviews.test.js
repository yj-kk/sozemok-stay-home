'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const reviews = require('../scripts/lib/reviews.js');

const LONG_EN = 'Lovely stay with a great host. '.repeat(14).trim();
const LONG_KO = '숙소가 정말 깨끗하고 호스트분도 친절하셨어요. '.repeat(7).trim();

function rawReview(overrides) {
  return {
    id: '1',
    comments: LONG_EN,
    language: 'en',
    createdAt: '2026-11-20T10:00:00Z',
    rating: 5,
    reviewer: { firstName: 'Ann', pictureUrl: 'https://a0.muscache.com/im/pictures/user/a.jpg' },
    localizedReview: null,
    ...overrides
  };
}

function apiResponse(list) {
  return { data: { presentation: { stayProductDetailPage: { reviews: { reviews: list } } } } };
}

test('mapAirbnbLang maps Airbnb language codes onto the site languages', () => {
  assert.equal(reviews.mapAirbnbLang('ko'), 'ko');
  assert.equal(reviews.mapAirbnbLang('en'), 'en');
  assert.equal(reviews.mapAirbnbLang('zh-TW'), 'zh-Hant');
  assert.equal(reviews.mapAirbnbLang('zh-HK'), 'zh-Hant');
  assert.equal(reviews.mapAirbnbLang('zh'), 'zh-Hans');
  assert.equal(reviews.mapAirbnbLang('zh-CN'), 'zh-Hans');
  assert.equal(reviews.mapAirbnbLang('ja'), 'ja');
});

test('cleanComment turns Airbnb markup into plain text with line breaks', () => {
  assert.equal(reviews.cleanComment('Hi<br/>there &amp; <b>you</b>&#39;re&nbsp;great'), "Hi\nthere & you're great");
  assert.equal(reviews.cleanComment('  a<br>b  '), 'a\nb');
  assert.equal(reviews.cleanComment('\u200bHi'), 'Hi');
});

test('estimateLines counts Korean and Chinese characters as double width', () => {
  assert.equal(reviews.estimateLines('a'.repeat(72)), 1);
  assert.equal(reviews.estimateLines('a'.repeat(73)), 2);
  assert.equal(reviews.estimateLines('가'.repeat(36)), 1);
  assert.equal(reviews.estimateLines('가'.repeat(37)), 2);
  assert.equal(reviews.estimateLines('one\ntwo\nthree'), 3);
});

test('extractReviews finds the review list in the Airbnb response', () => {
  const list = reviews.extractReviews(apiResponse([rawReview(), rawReview({ id: '2' })]));
  assert.equal(list.length, 2);
  assert.deepEqual(reviews.extractReviews({ data: {} }), []);
});

test('normalizeReview keeps what the page needs', () => {
  const r = reviews.normalizeReview(rawReview({ language: 'zh-TW', comments: '很好<br/>推薦' }));
  assert.deepEqual(r, {
    id: '1',
    author: 'Ann',
    avatar: 'https://a0.muscache.com/im/pictures/user/a.jpg',
    createdAt: '2026-11-20T10:00:00Z',
    date: '2026-11',
    rating: 5,
    originalLang: 'zh-Hant',
    original: '很好\n推薦'
  });
});

test('selectReviews keeps only recent 5-star reviews of at least 5 lines, newest first', () => {
  const pool = [
    reviews.normalizeReview(rawReview({ id: 'old', createdAt: '2026-01-01T00:00:00Z' })),
    reviews.normalizeReview(rawReview({ id: 'short', comments: 'Great!' })),
    reviews.normalizeReview(rawReview({ id: 'four-stars', rating: 4 })),
    reviews.normalizeReview(rawReview({ id: 'new-ko', language: 'ko', comments: LONG_KO, createdAt: '2026-11-30T00:00:00Z' })),
    reviews.normalizeReview(rawReview({ id: 'mid', createdAt: '2026-10-01T00:00:00Z' }))
  ];
  const picked = reviews.selectReviews(pool, { max: 2 });
  assert.deepEqual(picked.map((r) => r.id), ['new-ko', 'mid']);
});

test('selectReviews does not mutate its input', () => {
  const pool = [reviews.normalizeReview(rawReview({ id: 'a' })), reviews.normalizeReview(rawReview({ id: 'b', createdAt: '2026-12-01T00:00:00Z' }))];
  const before = pool.map((r) => r.id);
  reviews.selectReviews(pool, { max: 3 });
  assert.deepEqual(pool.map((r) => r.id), before);
});

test('localize builds text for every site language from per-locale responses', () => {
  const base = [reviews.normalizeReview(rawReview({ id: '9', language: 'ko', comments: '좋아요' }))];
  const byLocale = {
    ko: [rawReview({ id: '9', language: 'ko', comments: '좋아요' })],
    en: [rawReview({ id: '9', language: 'ko', comments: '좋아요', localizedReview: { comments: 'Nice' } })],
    'zh-Hans': [rawReview({ id: '9', language: 'ko', comments: '좋아요', localizedReview: { comments: '很好' } })],
    'zh-Hant': []
  };
  const [r] = reviews.localize(base, byLocale);
  assert.deepEqual(r.text, { ko: '좋아요', en: 'Nice', 'zh-Hans': '很好', 'zh-Hant': '很好' });
  assert.equal(r.original, undefined);
});

test('parseAggregateRating reads rating and review count from structured data', () => {
  const jsonLd = JSON.stringify({ '@type': 'VacationRental', aggregateRating: { ratingValue: 4.99, ratingCount: '379' } });
  assert.deepEqual(reviews.parseAggregateRating([jsonLd]), { rating: 4.99, reviewCount: 379 });
  assert.equal(reviews.parseAggregateRating(['not json', '{}']), null);
});

test('listingIdFromRequestUrl reads the room id the review request was made for', () => {
  const id = Buffer.from('StayListing:663234591122607413').toString('base64');
  const url = `https://www.airbnb.com/api/v3/StaysPdpReviewsQuery/abc?operationName=StaysPdpReviewsQuery&variables=${encodeURIComponent(JSON.stringify({ id, pdpReviewsRequest: {} }))}`;
  assert.equal(reviews.listingIdFromRequestUrl(url), '663234591122607413');
  assert.equal(reviews.listingIdFromRequestUrl('https://www.airbnb.com/api/v3/StaysPdpReviewsQuery/abc'), null);
  assert.equal(reviews.listingIdFromRequestUrl('not a url'), null);
});

test('dropSharedReviews keeps only reviews that belong to one stay', () => {
  const pools = {
    a: [{ id: '1' }, { id: '2' }, { id: '3' }],
    b: [{ id: '3' }, { id: '4' }]
  };
  const result = reviews.dropSharedReviews(pools);
  assert.deepEqual(result.a.map((r) => r.id), ['1', '2']);
  assert.deepEqual(result.b.map((r) => r.id), ['4']);
  assert.equal(pools.a.length, 3, 'input is not mutated');
});

test('dropSharedReviews leaves nothing when both stays got the same combined list', () => {
  const shared = [{ id: '1' }, { id: '2' }];
  const result = reviews.dropSharedReviews({ a: shared, b: shared });
  assert.deepEqual(result, { a: [], b: [] });
});

test('withSavedReviews keeps a shown review that today\'s list left out, with its saved translations', () => {
  const lib = require('../scripts/lib/reviews.js');
  const long = 'A lovely stay in Jeju. '.repeat(20);
  const saved = [
    { id: '1', createdAt: '2026-12-16', rating: 5, originalLang: 'en', author: 'Tsz', text: { ko: '한', en: long, 'zh-Hans': '简', 'zh-Hant': '繁' } },
    { id: '2', createdAt: '2026-12-12', rating: 5, originalLang: 'en', author: 'Old copy', text: { ko: '', en: long, 'zh-Hans': '', 'zh-Hant': '' } }
  ];
  const pool = [{ id: '2', createdAt: '2026-12-12', rating: 5, originalLang: 'en', author: 'Fresh', original: long }];

  const merged = lib.withSavedReviews(pool, saved);
  const shown = lib.localize(lib.selectReviews(merged), {});

  assert.deepEqual(shown.map((r) => r.author), ['Tsz', 'Fresh']);
  assert.deepEqual(shown[0].text, saved[0].text);
  assert.equal('original' in shown[0], false);
  assert.equal(pool.length, 1);
  assert.deepEqual(lib.withSavedReviews(pool, undefined), pool);
});

test('localize uses the other Chinese script when Airbnb has no translation for one of them', () => {
  const review = { id: '1', originalLang: 'en', author: 'Tsz', original: 'Lovely' };
  const translated = rawReview({ comments: 'Lovely', localizedReview: { comments: '很棒的房東' } });
  const untranslated = rawReview({ comments: 'Lovely' });

  const [result] = reviews.localize([review], { ko: [untranslated], 'zh-Hans': [untranslated], 'zh-Hant': [translated] });

  assert.equal(result.text['zh-Hans'], '很棒的房東');
  assert.equal(result.text.ko, 'Lovely');
});
