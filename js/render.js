/* HTML templates. Every data value goes through escapeHtml. */
(function (root) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var core = isNode ? require('./core.js') : root.SozemokCore;
  var icon = (isNode ? require('./icons.js') : root.SozemokIcons).icon;
  var LANG_NAMES = (isNode ? require('./i18n.js') : root.SozemokI18n).LANG_NAMES;
  var esc = core.escapeHtml;
  var SPEC_ICONS = { guests: 'guests', bedrooms: 'bedroom', beds: 'bed', baths: 'bath' };
  var MAX_STARS = 5;
  var AVATAR_SIZE = '?aki_policy=profile_x_medium'; // Airbnb's square 225px profile photo

  function fill(t, key, values) {
    return esc(core.format(t(key), values));
  }

  /* track: optional { button, stay } so app.js can count clicks to Airbnb. */
  function externalLink(href, className, inner, track) {
    var data = track ? ' data-track="' + esc(track.button) + '" data-stay="' + esc(track.stay) + '"' : '';
    return '<a class="' + className + '" href="' + esc(href) + '" target="_blank" rel="noopener"' + data + '>' + inner + '</a>';
  }

  function stars(rating) {
    var full = Math.round(rating);
    var row = '';
    for (var i = 0; i < MAX_STARS; i += 1) row += icon('star', i < full ? 'star' : 'star star--off');
    return '<span class="stars" role="img" aria-label="' + esc(rating + ' / ' + MAX_STARS) + '">' + row + '</span>';
  }

  function stayName(stay, t) {
    return core.format(t('stay.name'), { n: stay.number });
  }

  function gallery(stay, t) {
    var slides = stay.photos.map(function (src, i) {
      var alt = core.format(t('stay.photo'), { name: stayName(stay, t), n: i + 1 });
      return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="' + (i === 0 ? 'eager' : 'lazy') + '">';
    }).join('');
    var dots = stay.photos.map(function (_, i) {
      return '<span class="gallery__dot' + (i === 0 ? ' is-active' : '') + '"></span>';
    }).join('');
    return '<div class="gallery" data-gallery>' +
      '<div class="gallery__track">' + slides + '</div>' +
      '<span class="pill pill--float">' + icon('laurel') + esc(t('badge.guestFavorite')) + '</span>' +
      '<button type="button" class="gallery__nav gallery__nav--prev" data-gallery-step="-1" aria-label="' + esc(t('stay.prev')) + '">' + icon('chevronLeft') + '</button>' +
      '<button type="button" class="gallery__nav gallery__nav--next" data-gallery-step="1" aria-label="' + esc(t('stay.next')) + '">' + icon('chevronRight') + '</button>' +
      '<div class="gallery__dots" aria-hidden="true">' + dots + '</div>' +
    '</div>';
  }

  function specs(stay, t) {
    return '<ul class="specs">' + Object.keys(SPEC_ICONS).map(function (key) {
      return '<li>' + icon(SPEC_ICONS[key]) + fill(t, 'stay.' + key, { n: stay.specs[key] }) + '</li>';
    }).join('') + '</ul>';
  }

  function favoriteBlock(stay, t) {
    return '<div class="favorite">' +
      '<div class="favorite__score">' + icon('laurel', 'laurel laurel--left') + '<strong>' + esc(stay.rating.toFixed(2)) + '</strong>' + icon('laurel', 'laurel laurel--right') + '</div>' +
      '<div class="favorite__label"><strong>' + esc(t('badge.guestFavorite')) + '</strong><span>' + fill(t, 'stay.top', { n: stay.topPercent }) + '</span></div>' +
      '<div class="favorite__count"><strong>' + esc(stay.reviewCount) + '</strong><span>' + fill(t, 'reviews.count', { n: '' }).trim() + '</span></div>' +
    '</div>';
  }

  /* Name of a language in the visitor's language, e.g. 'nl' -> '네덜란드어'. */
  function languageName(code, lang) {
    try {
      return new Intl.DisplayNames([lang], { type: 'language' }).of(code) || code;
    } catch (err) {
      return LANG_NAMES[code] || code;
    }
  }

  function avatar(item) {
    var initial = esc(item.author.charAt(0));
    if (!item.avatar) return '<span class="avatar" aria-hidden="true">' + initial + '</span>';
    return '<span class="avatar" aria-hidden="true"><img src="' + esc(item.avatar + AVATAR_SIZE) + '" alt="' + esc(item.author) + '" loading="lazy" data-initial="' + initial + '"></span>';
  }

  function review(item, lang, t) {
    var note = core.translationNote(item, lang);
    var noteHtml = note ? '<p class="review__note">' + icon('globe') + fill(t, 'reviews.translated', { lang: languageName(note.from, lang) }) + '</p>' : '';
    var sub = [item.place, core.formatMonth(item.date, lang)].filter(Boolean).map(esc).join(' · ');
    return '<li class="review">' +
      '<div class="review__who">' + avatar(item) +
        '<div><strong>' + esc(item.author) + '</strong><span>' + sub + '</span></div></div>' +
      stars(item.rating) +
      '<p class="review__text" lang="' + esc(lang) + '" data-clamp>' + esc(core.pickText(item.text, lang)) + '</p>' +
      '<button type="button" class="review__more" data-more hidden>' + esc(t('reviews.more')) + '</button>' +
      noteHtml +
    '</li>';
  }

  function reviewsBlock(stay, lang, t, updatedAt) {
    if (!stay.reviews.length) return '';
    var updated = updatedAt ? '<p class="reviews__updated">' + fill(t, 'reviews.updated', { date: updatedAt.slice(0, 10) }) + '</p>' : '';
    return '<ul class="reviews">' + stay.reviews.map(function (r) { return review(r, lang, t); }).join('') + '</ul>' + updated;
  }

  function ratingBadge(stay) {
    if (stay.rating == null) return '';
    var count = stay.reviewCount != null ? ' <span>(' + esc(stay.reviewCount) + ')</span>' : '';
    return '<span class="stay__rating">' + icon('star', 'star') + esc(stay.rating.toFixed(2)) + count + '</span>';
  }

  /* The host's short Airbnb address, written out so that people and AI assistants can read and copy it. */
  function shortLink(stay) {
    return '<p class="stay__link">' + externalLink(stay.shortUrl, 'link', esc(stay.shortUrl.replace('https://', '')), { button: 'book', stay: stay.number }) + '</p>';
  }

  /* Small side-by-side cards, so that phone visitors see both stays before scrolling (hidden on wide screens). */
  function compareStays(stays, lang, t) {
    return '<ul class="compare">' + stays.map(function (stay) {
      var name = stayName(stay, t);
      return '<li class="compare__item">' +
        '<a class="compare__more" href="#' + esc(stay.id) + '">' +
          '<img src="' + esc(stay.photos[0]) + '" alt="' + esc(name) + '" loading="lazy">' +
          ratingBadge(stay) +
          '<strong>' + esc(core.pickText(stay.theme, lang)) + '</strong>' +
        '</a>' +
        externalLink(core.airbnbLink(stay, lang), 'btn btn--brand btn--block btn--small', icon('airbnb') + '<span>' + fill(t, 'stay.bookShort', { n: stay.number }) + '</span>', { button: 'book', stay: stay.number }) +
      '</li>';
    }).join('') + '</ul>';
  }

  function stayCard(stay, lang, t, updatedAt) {
    var link = core.airbnbLink(stay, lang);
    return '<article class="stay" id="' + esc(stay.id) + '">' +
      gallery(stay, t) +
      '<div class="stay__body">' +
        '<div class="stay__head">' + ratingBadge(stay) + '<h3>' + esc(stayName(stay, t)) +
          '<span class="stay__tagline">' + esc(t('stay.tagline')) + '</span></h3></div>' +
        '<p class="stay__area">' + esc(t('stay.area')) + '</p>' +
        specs(stay, t) +
        '<p class="stay__theme">' + esc(core.pickText(stay.theme, lang)) + '</p>' +
        '<p class="stay__summary">' + esc(core.pickText(stay.summary, lang)) + '</p>' +
        (stay.rating != null ? favoriteBlock(stay, t) : '') +
        externalLink(link, 'btn btn--brand btn--block', icon('airbnb') + fill(t, 'stay.book', { n: stay.number }), { button: 'book', stay: stay.number }) +
        shortLink(stay) +
        reviewsBlock(stay, lang, t, updatedAt) +
        externalLink(link, 'btn btn--outline btn--block', icon('airbnb') + fill(t, 'reviews.all', { n: stay.reviewCount != null ? stay.reviewCount : '' }), { button: 'reviews', stay: stay.number }) +
      '</div>' +
    '</article>';
  }

  function features(site, lang) {
    return site.features.map(function (f) {
      return '<li class="feature">' + icon(f.icon) +
        '<div><strong>' + esc(core.pickText(f.title, lang)) + '</strong><span>' + esc(core.pickText(f.detail, lang)) + '</span></div></li>';
    }).join('');
  }

  function notes(site, lang) {
    return site.notes.map(function (n) { return '<li>' + esc(core.pickText(n, lang)) + '</li>'; }).join('');
  }

  /* The map service's own app icon, drawn in css/style.css. */
  function mapIcon(key) {
    return '<span class="map-icon map-icon--' + key + '" aria-hidden="true"></span>';
  }

  function mapButtons(links, t) {
    return ['naver', 'kakao', 'google'].map(function (key) {
      return externalLink(links[key], 'btn btn--outline btn--small', mapIcon(key) + esc(t('map.' + key)) + icon('external'));
    }).join('');
  }

  function addressBlock(loc, lang, t) {
    if (!loc.address) {
      return '<p class="location__area">' + icon('pin') + esc(core.pickText(loc.area, lang)) + '</p>' +
        '<p class="muted small">' + esc(t('location.approx')) + '</p>';
    }
    var english = lang === 'ko' || !loc.addressEn ? '' :
      '<p class="location__area">' + icon('pin') + esc(loc.addressEn) + '</p>';
    var taxi = lang === 'ko' ? '' : '<p class="muted small">' + esc(t('location.taxi')) + '</p>';
    return english +
      '<div class="taxi-card"><span class="label">' + esc(t(lang === 'ko' ? 'location.address' : 'location.addressLocal')) + '</span>' +
        '<p lang="ko" class="taxi-card__address">' + esc(loc.address) + '</p>' + taxi +
        '<button type="button" class="btn btn--outline btn--small" data-copy="' + esc(loc.address) + '">' + icon('copy') + esc(t('location.copy')) + '</button>' +
      '</div>';
  }

  function location(loc, lang, t) {
    var links = core.mapLinks(loc);
    var nearby = loc.nearby.map(function (p) {
      return '<li>' + icon(p.icon) + '<span>' + esc(core.pickText(p.text, lang)) + '</span></li>';
    }).join('');
    return '<div class="location__grid">' +
      '<div class="map-wrap"><iframe class="map" src="' + esc(links.embed) + '" title="' + esc(loc.label) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
        (loc.address ? '' : '<span class="map-area" aria-hidden="true"></span>') + '</div>' +
      '<div class="location__info">' +
        addressBlock(loc, lang, t) +
        '<ul class="nearby">' + nearby + '</ul>' +
        '<div class="map-buttons">' + mapButtons(links, t) + '</div>' +
        '<p class="tip">' + esc(t('location.tip')) + '</p>' +
      '</div>' +
    '</div>';
  }

  function hostBio(h, lang) {
    return core.pickText(h.bio, lang).split('\n\n').map(function (para) {
      return '<p>' + esc(para) + '</p>';
    }).join('');
  }

  function hostFacts(h, lang, t) {
    return '<dl class="host-facts">' + h.facts.map(function (fact) {
      return '<div>' + icon(fact.icon) + '<dt>' + esc(t('host.fact.' + fact.key)) + '</dt>' +
        '<dd>' + esc(core.pickText(fact.value, lang)) + '</dd></div>';
    }).join('') + '</dl>';
  }

  function hostInterests(h, lang, t) {
    var tags = (h.interests[lang] || h.interests.ko).map(function (name) {
      return '<li>' + esc(name) + '</li>';
    }).join('');
    return '<div class="host-interests"><h4>' + esc(t('host.interests')) + '</h4><ul>' + tags + '</ul></div>';
  }

  function host(site, lang, t) {
    var h = site.host;
    return '<div class="host-card">' +
      '<div class="host-card__id"><span class="avatar avatar--lg" aria-hidden="true">' + esc(h.name.charAt(0)) + '<span class="avatar__badge">' + icon('medal') + '</span></span>' +
        '<strong>' + esc(h.name) + '</strong><span>' + icon('medal') + esc(t('badge.superhost')) + '</span></div>' +
      '<ul class="host-card__facts">' +
        '<li>' + icon('chat') + fill(t, 'host.reviews', { n: Number(h.reviewCount).toLocaleString(lang) }) + '</li>' +
        '<li>' + icon('medal') + fill(t, 'host.years', { n: h.years }) + '</li>' +
        '<li>' + icon('shield') + esc(t('host.verified')) + '</li>' +
        '<li>' + icon('chat') + esc(t('host.response')) + '</li>' +
        '<li>' + icon('globe') + esc(t('host.languages')) + '</li>' +
      '</ul>' +
    '</div>' +
    '<div class="host-text">' +
      '<h3>' + fill(t, 'host.name', { name: h.name }) + '</h3>' +
      '<div class="host-bio">' + hostBio(h, lang) + '</div>' +
      hostFacts(h, lang, t) +
      hostInterests(h, lang, t) +
      '<p class="muted small">' + icon('woodwork') + esc(t('host.studio')) + ' · ' +
        externalLink('https://www.instagram.com/' + site.studioInstagram + '/', 'link', '@' + esc(site.studioInstagram)) + '</p>' +
      '<p class="muted">' + esc(t('contact.lead')) + '</p>' +
      '<div class="contact-buttons">' +
        externalLink(site.kakaoChannel, 'btn btn--kakao', icon('chat') + esc(t('contact.kakao'))) +
        externalLink('https://www.instagram.com/' + site.instagram + '/', 'btn btn--dark', icon('instagramApp', 'icon--app') + esc(t('contact.instagram')) + ' <span class="handle">@' + esc(site.instagram) + '</span>') +
      '</div>' +
    '</div>';
  }

  function faq(site, lang) {
    return site.faq.map(function (item) {
      return '<details class="faq__item"><summary>' + esc(core.pickText(item.q, lang)) + '</summary>' +
        '<p>' + core.linkText(core.pickText(item.a, lang)) + '</p></details>';
    }).join('');
  }

  /* Links to each language's page; the current one is marked. */
  function langSwitch(lang, paths) {
    return Object.keys(paths).map(function (code) {
      var current = code === lang ? ' aria-current="page"' : '';
      return '<a href="' + esc(paths[code]) + '" data-lang="' + esc(code) + '" lang="' + esc(code) + '" hreflang="' + esc(code) + '"' + current + '>' + esc(LANG_NAMES[code]) + '</a>';
    }).join('');
  }

  var api = {
    faq: faq,
    langSwitch: langSwitch,
    mapIcon: mapIcon,
    externalLink: externalLink,
    compareStays: compareStays,
    stayCard: stayCard,
    reviewsBlock: reviewsBlock,
    shortLink: shortLink,
    features: features,
    notes: notes,
    location: location,
    host: host
  };

  if (isNode) module.exports = api;
  else root.SozemokRender = api;
})(this);
