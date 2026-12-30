/* Pure helpers for the 3-day course pages. No I/O. */
'use strict';

const core = require('../../js/core.js');
const { LANGS } = require('../../js/i18n.js');
const render = require('../../js/render.js');
const { PLACE_GROUPS } = require('../../data/places.js');
const { COURSE_PUBLISHED, COURSE_UPDATED, EXTRA_PLACES, WHEN, COURSE_DAYS, COURSE_TIPS, COURSE_FAQ, COURSE_TEXT } = require('../../data/course.js');
const guide = require('./guide.js');
const pages = require('./pages.js');

const esc = core.escapeHtml;
const NAME_LETTERS = 'abcdefgh';
const PLACES = new Map(PLACE_GROUPS.flatMap((group) => group.places).concat(EXTRA_PLACES).map((place) => [place.name.ko, place]));

function findPlace(name) {
  if (!PLACES.has(name)) throw new Error(`The course names an unknown place: ${name}`);
  return PLACES.get(name);
}

/* Fills {a}, {b}, ... with the names of the places. */
function withNames(text, places, lang) {
  const names = Object.fromEntries(places.map((name, i) => [NAME_LETTERS[i], findPlace(name).name[lang]]));
  return core.format(text[lang], names);
}

/* The questions with place names filled in, in the shape used by the home page's FAQ. */
const FAQ = COURSE_FAQ.map((item) => ({
  q: item.q,
  a: Object.fromEntries(LANGS.map((lang) => [lang, withNames(item.a, item.places, lang)]))
}));

/* One line per day with its stops in order, easy to read and to quote. */
function summary(lang) {
  const days = COURSE_DAYS.map((day) => {
    const stops = day.steps.filter((step) => step.places)
      .map((step) => step.places.map((name) => findPlace(name).name[lang]).join(step.together ? ' → ' : ` ${COURSE_TEXT.orWord[lang]} `));
    return `<li>${esc(stops.join(' → '))}</li>`;
  });
  return days.map((line, i) => line.replace('<li>', `<li><strong>${esc(core.format(COURSE_TEXT.dayShort[lang], { n: i + 1 }))}</strong> `)).join('');
}

function stepHtml(step, lang, g) {
  const choice = !step.stay && step.places.length > 1 && !step.together ? `<p class="course-step__or">${esc(COURSE_TEXT.or[lang])}</p>` : '';
  const body = step.stay
    ? `<p class="course-step__stay">${guide.linkStayName(esc(step.stay[lang]), lang, g)}</p>`
    : `${choice}<ul class="places">${step.places.map((name) => guide.placeCard(findPlace(name), lang, g, 'h3')).join('')}</ul>`;
  return `<li class="course-step"><p class="course-step__when">${esc(WHEN[step.when][lang])}</p><div>${body}</div></li>`;
}

function daySection(day, index, lang, g) {
  return `<section class="section section--line" id="day-${index + 1}"><div class="container">` +
    `<div class="section__head"><h2>${esc(day.title[lang])}</h2></div>` +
    `<ol class="course-steps">${day.steps.map((step) => stepHtml(step, lang, g)).join('')}</ol></div></section>`;
}

function structuredData(lang, t, g, site, stays) {
  const url = pages.pageUrl(lang, pages.COURSE_PATHS);
  const stops = COURSE_DAYS.flatMap((day) => day.steps.flatMap((step) => step.places || [])).map(findPlace);
  const trip = {
    '@type': 'TouristTrip',
    '@id': `${url}#trip`,
    url,
    name: COURSE_TEXT.here[lang],
    description: COURSE_TEXT.description[lang],
    provider: { '@id': pages.LODGING_ID },
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: stops.length,
      itemListElement: stops.map((place, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'Place', name: place.name[lang], description: place.text[lang], ...guide.photoData(place), hasMap: guide.placeMapLinks(place).google }
      }))
    }
  };
  const article = {
    '@type': 'Article',
    '@id': url,
    url,
    headline: COURSE_TEXT.here[lang],
    description: COURSE_TEXT.description[lang],
    image: stays[0].photos[0],
    inLanguage: lang,
    datePublished: COURSE_PUBLISHED,
    dateModified: COURSE_UPDATED,
    author: { '@type': 'Person', name: 'YJ', url: pages.pageUrl(lang) + '#host' },
    publisher: { '@id': pages.LODGING_ID },
    about: { '@id': `${url}#trip` }
  };
  const crumbs = [[g('home'), pages.PAGE_PATHS], [g('here'), pages.GUIDE_PATHS], [COURSE_TEXT.here[lang], pages.COURSE_PATHS]];
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, paths], i) => ({ '@type': 'ListItem', position: i + 1, name, item: pages.pageUrl(lang, paths) }))
  };
  return { '@context': 'https://schema.org', '@graph': [article, trip, breadcrumb, pages.faqData(lang, FAQ, url), pages.lodgingData(lang, t, site, stays)] };
}

/* The course as text for llms.txt, in English. */
function llmsLines() {
  const lang = 'en';
  const days = COURSE_DAYS.flatMap((day) => ['', `### ${day.title[lang]}`, '', ...day.steps.map((step) => {
    const names = (step.places || []).map((name) => findPlace(name).name[lang]).join(step.together ? ', ' : ' or ');
    return `- ${WHEN[step.when][lang]}: ${step.stay ? step.stay[lang] : names}`;
  })]);
  const links = LANGS.map((code) => `- [${COURSE_TEXT.title[code]}](${pages.pageUrl(code, pages.COURSE_PATHS)})`);
  return [`## ${COURSE_TEXT.here[lang]}: an itinerary by the host of Sozemok Stay`, '', ...links, ...days, '',
    ...FAQ.map((item) => `- **${item.q[lang]}** ${item.a[lang]}`)];
}

/* Builds the full HTML of one language's course page. */
function renderCourse({ lang, template, site, stays, assetVersions = {} }) {
  const t = pages.translator(lang);
  const g = guide.wording(lang);
  const text = Object.fromEntries(['eyebrow', 'heading', 'note', 'here', 'summary', 'tips', 'all'].map((key) => [`c.${key}`, esc(COURSE_TEXT[key][lang])]));
  const guideText = Object.fromEntries(['home', 'here', 'jump', 'faq.title', 'stay.title', 'stay.text'].map((key) => [`g.${key}`, esc(g(key))]));
  const values = {
    ...text,
    ...guideText,
    lang,
    head: pages.headTags({
      lang,
      paths: pages.COURSE_PATHS,
      title: COURSE_TEXT.title[lang],
      description: COURSE_TEXT.description[lang],
      image: stays[0].photos[0],
      data: structuredData(lang, t, g, site, stays)
    }),
    homeHref: pages.PAGE_PATHS[lang],
    guideHref: pages.GUIDE_PATHS[lang],
    clickLogUrl: esc(site.clickLogUrl || ''),
    updated: esc(g('updated', { date: COURSE_UPDATED })),
    lead: guide.linkStayName(esc(COURSE_TEXT.lead[lang]), lang, g),
    langSwitch: render.langSwitch(lang, pages.COURSE_PATHS),
    jumpLinks: COURSE_DAYS.map((_, i) => `<a class="pill" href="#day-${i + 1}">${esc(core.format(COURSE_TEXT.dayShort[lang], { n: i + 1 }))}</a>`).join(''),
    summary: summary(lang),
    faq: render.faq({ faq: FAQ }, lang),
    days: COURSE_DAYS.map((day, i) => daySection(day, i, lang, g)).join('\n'),
    tips: COURSE_TIPS.map((tip) => `<li class="place"><h3>${esc(tip.title[lang])}</h3><p class="place__text">${esc(withNames(tip.text, tip.places, lang))}</p></li>`).join(''),
    siteLink: guide.siteLink(lang),
    reviewsLink: guide.reviewsLink(lang, stays),
    stayLinks: guide.stayLinks(lang, t, stays),
    year: esc(site.year),
    license: esc(core.pickText(site.license, lang))
  };
  return pages.versionAssets(pages.fillTemplate(template, values, t), assetVersions);
}

module.exports = { renderCourse, llmsLines };
