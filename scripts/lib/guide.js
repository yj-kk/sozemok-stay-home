/* Pure helpers for the guide pages (host's recommended places) and their preview on the home page. No I/O. */
'use strict';

const core = require('../../js/core.js');
const { LANGS } = require('../../js/i18n.js');
const { icon } = require('../../js/icons.js');
const render = require('../../js/render.js');
const { PLACE_GROUPS, GUIDE_UPDATED } = require('../../data/places.js');
const { GUIDE_TEXT } = require('../../data/guide-text.js');
const { GUIDE_FAQ } = require('../../data/guide-faq.js');
const { COURSE_TEXT } = require('../../data/course.js');
const { REVIEWS_TEXT } = require('../../data/reviews-text.js');
const pages = require('./pages.js');

const REVIEW_STEP = 50;

const esc = core.escapeHtml;
const HOUR = 60;
const MAPS = ['naver', 'kakao', 'google'];
const EMBED_LOCALES = { ko: 'ko', en: 'en', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' };
const EMBED_ZOOM = 15;
const PHOTO_SIZE = { width: 900, height: 600 }; // what scripts/place-photo.swift writes
const ALL_PLACES = PLACE_GROUPS.flatMap((group) => group.places);

function wording(lang) {
  const table = GUIDE_TEXT[lang];
  return (key, values = {}) => {
    if (table[key] == null) throw new Error(`Missing guide text "${key}" for ${lang}`);
    return core.format(table[key], { n: ALL_PLACES.length, date: GUIDE_UPDATED, ...values });
  };
}

/* Korean search words work best on every map, whatever language the page is in. */
function searchWords(place, map) {
  return (place.search && place.search[map]) || place.map || `제주 ${place.name.ko}`;
}

/* The map shown inside the page. Of the three, only Google's needs no key. */
function placeMapEmbed(place, lang) {
  const words = (place.search && place.search.embed) || searchWords(place, 'google');
  return `https://www.google.com/maps?q=${encodeURIComponent(words)}&hl=${EMBED_LOCALES[lang]}&z=${EMBED_ZOOM}&output=embed`;
}

function placeMapLinks(place) {
  const words = (map) => encodeURIComponent(searchWords(place, map));
  return {
    naver: `https://map.naver.com/p/search/${words('naver')}`,
    kakao: `https://map.kakao.com/link/search/${words('kakao')}`,
    google: `https://www.google.com/maps/search/?api=1&query=${words('google')}`
  };
}

function travelTime(minutes, g) {
  if (minutes === 0) return g('time.walk');
  return minutes >= HOUR ? g('time.hour') : g('time.min', { n: minutes });
}

function placeLink(href, label, ariaLabel, iconHtml = '') {
  return `<a href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(ariaLabel)}">${iconHtml}${esc(label)}</a>`;
}

function photoPath(place) {
  return `/img/places/${place.photo.file}`;
}

/* The photo's address for search engines. */
function photoData(place) {
  return place.photo ? { image: pages.SITE_URL + photoPath(place) } : {};
}

/* Describes the photo and, when the travel time is known, how close the place is to the stay. */
function photoAlt(place, lang, g) {
  const photo = place.photo.alt[lang];
  return place.minutes ? g('photo.near', { photo, n: place.minutes }) : photo;
}

function placePhoto(place, lang, g) {
  if (!place.photo) return '';
  return `<img class="place__photo" src="${esc(photoPath(place))}" alt="${esc(photoAlt(place, lang, g))}" ` +
    `width="${PHOTO_SIZE.width}" height="${PHOTO_SIZE.height}" loading="lazy" decoding="async">`;
}

/* Opens under the place; js/app.js loads the map the first time. Links that leave the page are only inside. */
function placeMap(place, lang, g) {
  const name = place.name[lang];
  const maps = placeMapLinks(place);
  const links = MAPS.map((map) => placeLink(maps[map], g(map), g('mapOf', { name, map: g(map) }), render.mapIcon(map)));
  return `<details class="place__map"><summary aria-label="${esc(`${name} ${g('map.open')}`)}">${icon('pin')}${esc(g('map.open'))}</summary>` +
    `<div class="place__frame" data-map="${esc(placeMapEmbed(place, lang))}" data-title="${esc(`${name} ${g('google')}`)}"></div>` +
    `<p class="place__apps">${esc(g('map.apps'))}</p><p class="place__links">${links.join('')}</p></details>`;
}

function placeCard(place, lang, g, headingTag) {
  const name = place.name[lang];
  const korean = name === place.name.ko ? '' : `<span class="place__ko" lang="ko">${esc(place.name.ko)}</span>`;
  const tag = place.tag ? `<span class="place__tag place__tag--${place.tag}">${esc(g(`tag.${place.tag}`))}</span>` : '';
  const booking = place.booking ? `<p class="place__links">${placeLink(place.booking, g('booking'), `${name} ${g('booking')}`)}</p>` : '';
  return `<li class="place">${placePhoto(place, lang, g)}<div class="place__head"><${headingTag}>${esc(name)}${korean}</${headingTag}>${tag}</div>` +
    `<p class="place__meta">${icon('pin')}<span>${esc([place.area[lang]].concat(place.minutes == null ? [] : travelTime(place.minutes, g)).join(' · '))}</span></p>` +
    `<p class="place__text">${esc(place.text[lang])}</p>` +
    `${booking}${placeMap(place, lang, g)}</li>`;
}

function groupSection(group, lang, g) {
  return `<section class="section section--line" id="${group.id}"><div class="container">` +
    `<div class="section__head"><h2>${esc(g(`${group.id}.title`))}</h2></div>` +
    `<ul class="places">${group.places.map((place) => placeCard(place, lang, g, 'h3')).join('')}</ul></div></section>`;
}

function courseLink(lang) {
  return `<a class="btn btn--guide" href="${pages.COURSE_PATHS[lang]}">${icon('pin')}${esc(COURSE_TEXT.link[lang])}</a>`;
}

/* The nearest favourites, shown in the home page's location section. */
function guidePreview(lang) {
  const g = wording(lang);
  const cards = ALL_PLACES.filter((place) => place.featured).map((place) => placeCard(place, lang, g, 'h4')).join('');
  return `<div class="guide-preview"><h3>${esc(g('preview.title'))}</h3><p class="muted">${esc(g('preview.lead'))}</p>` +
    `<ul class="places">${cards}</ul>` +
    `<div class="guide-preview__links"><a class="btn btn--outline" href="${pages.GUIDE_PATHS[lang]}">${esc(g('preview.all'))}</a>${courseLink(lang)}</div></div>`;
}

function structuredData(lang, t, g, site, stays) {
  const url = pages.pageUrl(lang, pages.GUIDE_PATHS);
  const page = {
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name: g('title'),
    description: g('description'),
    inLanguage: lang,
    dateModified: GUIDE_UPDATED,
    publisher: { '@id': pages.LODGING_ID },
    about: { '@id': pages.LODGING_ID },
    mainEntity: { '@id': `${url}#places` }
  };
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: g('home'), item: pages.pageUrl(lang) },
      { '@type': 'ListItem', position: 2, name: g('here'), item: url }
    ]
  };
  const items = PLACE_GROUPS.flatMap((group) => group.places.map((place) => ({
    '@type': group.schemaType,
    name: place.name[lang],
    ...(place.name[lang] === place.name.ko ? {} : { alternateName: place.name.ko }),
    description: place.text[lang],
    ...photoData(place),
    address: { '@type': 'PostalAddress', streetAddress: place.address, addressRegion: '제주특별자치도', addressCountry: 'KR' },
    hasMap: placeMapLinks(place).google
  })));
  const list = {
    '@type': 'ItemList',
    '@id': `${url}#places`,
    name: g('here'),
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item }))
  };
  return { '@context': 'https://schema.org', '@graph': [page, breadcrumb, list, pages.faqData(lang, GUIDE_FAQ, url), pages.lodgingData(lang, t, site, stays)] };
}

/* Links the first mention of the stay's name to the home page; html is already escaped. */
function linkStayName(html, lang, g) {
  const name = esc(g('home'));
  return html.replace(name, `<a href="${pages.PAGE_PATHS[lang]}">${name}</a>`);
}

function siteLink(lang) {
  return `<a href="${pages.PAGE_PATHS[lang]}">${esc(new URL(pages.SITE_URL).host)}</a>`;
}

/* Both stays' reviews, rounded down so that "700 or more" stays true while the number grows. */
function reviewTotal(stays) {
  const sum = stays.reduce((total, stay) => total + (stay.reviewCount || 0), 0);
  return Math.floor(sum / REVIEW_STEP) * REVIEW_STEP;
}

/* Leads to the review page with today's number of reviews on it. */
function reviewsLink(lang, stays, className = '') {
  return `<a${className ? ` class="${className}"` : ''} href="${pages.REVIEWS_PATHS[lang]}">${esc(core.format(REVIEWS_TEXT.link[lang], { sum: reviewTotal(stays) }))}</a>`;
}

/* Each stay's name, size and rating, with its Airbnb button. Clicks are counted like on the home page. */
function stayLinks(lang, t, stays) {
  return stays.map((stay) => {
    const name = core.format(t('stay.name'), { n: stay.number });
    const facts = ['guests', 'bedrooms', 'beds', 'baths'].map((key) => core.format(t(`stay.${key}`), { n: stay.specs[key] }));
    const rating = stay.rating == null ? [] : [`★ ${stay.rating.toFixed(2)} (${stay.reviewCount})`];
    return `<li class="guide-stay__item"><h3><a href="${pages.PAGE_PATHS[lang]}#${esc(stay.id)}">${esc(name)}</a></h3>` +
      `<p>${esc([...rating, ...facts].join(' · '))}</p>` +
      render.externalLink(core.airbnbLink(stay, lang), 'btn btn--brand', icon('airbnb') + esc(core.format(t('stay.bookShort'), { n: stay.number })), { button: 'book', stay: stay.number }) + render.shortLink(stay) + '</li>';
  }).join('');
}

/* Plain-text summary of the site for AI assistants (llmstxt.org), in English with Korean names. extraLines: more sections. */
function llmsText(site, stays, extraLines = []) {
  const lang = 'en';
  const t = pages.translator(lang);
  const g = wording(lang);
  const stayLines = stays.map((stay) => `- [${core.format(t('stay.name'), { n: stay.number })}](${core.airbnbPage(stay)}): ` +
    `${core.pickText(stay.theme, lang)}. ${core.pickText(stay.summary, lang)} Up to ${stay.specs.guests} guests. Book Sozemok Stay #${stay.number} on Airbnb: ${core.airbnbPage(stay)} (short address: ${stay.shortUrl})`);
  const pageLines = LANGS.flatMap((code) => [
    `- [${pages.translator(code)('meta.title')}](${pages.pageUrl(code)})`,
    `- [${wording(code)('title')}](${pages.pageUrl(code, pages.GUIDE_PATHS)})`
  ]);
  const faqLines = site.faq.map((item) => `- **${core.pickText(item.q, lang)}** ${core.pickText(item.a, lang)}`);
  const placeLines = PLACE_GROUPS.flatMap((group) => ['', `### ${g(`${group.id}.title`)}`, '', ...group.places.map((place) =>
    `- ${place.name.en} (${place.name.ko}), ${place.area.en}, ${travelTime(place.minutes, g)}: ${place.text.en}`)]);
  return [
    '# Sozemok Stay (소제목스테이)', '',
    `> ${t('meta.description')}`, '',
    `Website: ${pages.SITE_URL}/ · Address: ${site.location.addressEn}`, '',
    '## Stays', '', ...stayLines, '',
    '## Questions and answers', '', ...faqLines, '',
    '## Pages', '', ...pageLines, '',
    ...(extraLines.length ? [...extraLines, ''] : []),
    `## ${ALL_PLACES.length} places recommended by the host of Sozemok Stay`, '',
    `Travel times start from Sozemok Stay. Updated ${GUIDE_UPDATED}. Source: ${pages.pageUrl(lang, pages.GUIDE_PATHS)}`,
    ...placeLines, ''
  ].join('\n');
}

/* Builds the full HTML of one language's guide page. */
function renderGuide({ lang, template, site, stays, assetVersions = {} }) {
  const t = pages.translator(lang);
  const g = wording(lang);
  const text = Object.fromEntries(['eyebrow', 'heading', 'note', 'updated', 'home', 'here', 'jump', 'faq.title', 'stay.title', 'stay.text']
    .map((key) => [`g.${key}`, esc(g(key))]));
  const values = {
    ...text,
    lang,
    head: pages.headTags({
      lang,
      paths: pages.GUIDE_PATHS,
      title: g('title'),
      description: g('description'),
      image: stays[0].photos[0],
      data: structuredData(lang, t, g, site, stays)
    }),
    homeHref: pages.PAGE_PATHS[lang],
    guideHref: pages.GUIDE_PATHS[lang],
    clickLogUrl: esc(site.clickLogUrl || ''),
    lead: linkStayName(esc(g('lead')), lang, g),
    courseLink: courseLink(lang),
    faq: render.faq({ faq: GUIDE_FAQ }, lang),
    siteLink: siteLink(lang),
    reviewsLink: reviewsLink(lang, stays),
    langSwitch: render.langSwitch(lang, pages.GUIDE_PATHS),
    jumpLinks: PLACE_GROUPS.map((group) => `<a class="pill" href="#${group.id}">${esc(g(`${group.id}.short`))} ${group.places.length}</a>`).join(''),
    groups: PLACE_GROUPS.map((group) => groupSection(group, lang, g)).join('\n'),
    stayLinks: stayLinks(lang, t, stays),
    year: esc(site.year),
    license: esc(core.pickText(site.license, lang))
  };
  return pages.versionAssets(pages.fillTemplate(template, values, t), assetVersions);
}

module.exports = { wording, placeMapLinks, placeMapEmbed, photoAlt, photoData, placeCard, linkStayName, siteLink, reviewTotal, reviewsLink, stayLinks, guidePreview, renderGuide, llmsText };
