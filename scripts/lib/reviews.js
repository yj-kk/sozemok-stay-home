/* Pure helpers for turning Airbnb listing data into the site's review data. No I/O here. */
'use strict';

const SITE_LANGS = ['ko', 'en', 'zh-Hans', 'zh-Hant'];
const MIN_RATING = 5;
const MIN_LINES = 5;
const MAX_REVIEWS = 3;
/* About how many narrow characters fit on one line of a review on the desktop card. */
const LINE_WIDTH = 72;
const OTHER_CHINESE = { 'zh-Hans': 'zh-Hant', 'zh-Hant': 'zh-Hans' };
const TRADITIONAL = /^zh-(tw|hk|mo|hant)/i;
const WIDE_CHAR = /[ᄀ-ᇿ⺀-鿿가-힯豈-﫿＀-￯]/;

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'", '&nbsp;': ' ' };

function mapAirbnbLang(code) {
  const tag = String(code || '');
  if (TRADITIONAL.test(tag)) return 'zh-Hant';
  if (/^zh/i.test(tag)) return 'zh-Hans';
  return tag.split('-')[0].toLowerCase();
}

function cleanComment(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|nbsp|#39|#x27);/g, (m) => ENTITIES[m])
    .replace(/[\u200b\u200c\u200d\ufeff]/g, '')
    .trim();
}

function textWidth(line) {
  let width = 0;
  for (const ch of line) width += WIDE_CHAR.test(ch) ? 2 : 1;
  return width;
}

/* Rough number of lines the text takes on the card: wide (Korean/Chinese) characters count double. */
function estimateLines(text) {
  return String(text).split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(textWidth(line) / LINE_WIDTH)), 0);
}

function extractReviews(apiJson) {
  const list = apiJson && apiJson.data && apiJson.data.presentation &&
    apiJson.data.presentation.stayProductDetailPage &&
    apiJson.data.presentation.stayProductDetailPage.reviews &&
    apiJson.data.presentation.stayProductDetailPage.reviews.reviews;
  return Array.isArray(list) ? list : [];
}

function normalizeReview(raw) {
  const reviewer = raw.reviewer || {};
  return {
    id: String(raw.id),
    author: reviewer.firstName || '',
    avatar: reviewer.pictureUrl || '',
    createdAt: raw.createdAt,
    date: String(raw.createdAt).slice(0, 7),
    rating: raw.rating,
    originalLang: mapAirbnbLang(raw.language),
    original: cleanComment(raw.comments)
  };
}

/* Newest first; only 5-star reviews long enough to say something. Returns a new array. */
function selectReviews(pool, options) {
  const max = (options && options.max) || MAX_REVIEWS;
  return pool
    .filter((r) => r.rating >= MIN_RATING && estimateLines(r.original) >= MIN_LINES)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, max);
}

/* Airbnb's translation of one review for a site language, or '' when it has none (yet). */
function translation(byLocale, lang, id) {
  const match = (byLocale[lang] || []).find((raw) => String(raw.id) === id);
  return cleanComment(match && match.localizedReview && match.localizedReview.comments);
}

/* Airbnb serves a different part of the review list each time, so a review already on the site can be
 * missing from today's list. Adds those saved reviews (with their texts) to the pool. Returns a new array. */
function withSavedReviews(pool, saved) {
  const served = new Set(pool.map((r) => String(r.id)));
  const missing = (saved || []).filter((r) => !served.has(String(r.id)))
    .map((r) => ({ ...r, original: r.text[r.originalLang] || r.text.en }));
  return [...pool, ...missing];
}

/* byLocale: { siteLang: [raw reviews as served in that language] }. Without a translation, uses the saved one,
 * then the other Chinese script's, then the original text. */
function localize(selected, byLocale) {
  return selected.map((review) => {
    const { original, text: savedText = {}, ...rest } = review;
    const text = {};
    for (const lang of SITE_LANGS) {
      const saved = savedText[lang] === original ? '' : savedText[lang];
      text[lang] = lang === review.originalLang ? original
        : translation(byLocale, lang, review.id) || saved ||
          translation(byLocale, OTHER_CHINESE[lang], review.id) || original;
    }
    return { ...rest, text };
  });
}

/* The room id a StaysPdpReviewsQuery request asked for (its id is base64 "StayListing:<room>"), or null. */
function listingIdFromRequestUrl(url) {
  try {
    const variables = JSON.parse(new URL(url).searchParams.get('variables'));
    const decoded = Buffer.from(String(variables.id), 'base64').toString('utf8');
    const match = /^StayListing:(\d+)$/.exec(decoded);
    return match ? match[1] : null;
  } catch (err) {
    return null;
  }
}

/* poolsByStay: { stayId: [reviews] }. A review belongs to one listing, so any id seen under more
 * than one stay means Airbnb sent a mixed list: drop it everywhere. Returns new arrays. */
function dropSharedReviews(poolsByStay) {
  const seen = new Map();
  for (const pool of Object.values(poolsByStay)) {
    for (const id of new Set(pool.map((r) => String(r.id)))) seen.set(id, (seen.get(id) || 0) + 1);
  }
  return Object.fromEntries(Object.entries(poolsByStay)
    .map(([stayId, pool]) => [stayId, pool.filter((r) => seen.get(String(r.id)) === 1)]));
}

function parseAggregateRating(jsonLdBlocks) {
  for (const block of jsonLdBlocks) {
    let data;
    try { data = JSON.parse(block); } catch (err) { continue; }
    const agg = data && data.aggregateRating;
    if (agg && agg.ratingValue != null) {
      return { rating: Number(agg.ratingValue), reviewCount: Number(agg.ratingCount) };
    }
  }
  return null;
}

module.exports = {
  SITE_LANGS,
  mapAirbnbLang,
  cleanComment,
  estimateLines,
  extractReviews,
  normalizeReview,
  selectReviews,
  withSavedReviews,
  localize,
  listingIdFromRequestUrl,
  dropSharedReviews,
  parseAggregateRating
};
