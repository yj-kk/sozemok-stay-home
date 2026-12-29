/*
 * Page behaviour. Each language has its own pre-built page (scripts/build-pages.mjs), so this script only
 * remembers the visitor's language and wires up the small interactions.
 */
(function (root) {
  'use strict';

  var core = root.SozemokCore;
  var i18n = root.SozemokI18n;
  var STORAGE_KEY = 'sozemok.lang';
  var COPIED_RESET_MS = 1800;
  var BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|kakaotalk-scrap/i;

  var lang = document.documentElement.getAttribute('data-page-lang') || 'ko';

  function t(key) {
    var table = i18n.MESSAGES[lang] || i18n.MESSAGES.en;
    return table[key] || i18n.MESSAGES.en[key] || key;
  }

  function readStoredLang() {
    try { return root.localStorage.getItem(STORAGE_KEY); } catch (err) { return null; }
  }

  function storeLang(code) {
    try { root.localStorage.setItem(STORAGE_KEY, code); } catch (err) { /* private mode: the choice lasts this visit only */ }
  }

  function pageFor(code) {
    var link = document.querySelector('#lang-switch [data-lang="' + code + '"]');
    return link ? link.getAttribute('href') : null;
  }

  /*
   * Sends a visitor to their language's page. ?lang= works on any page. Only on the home page (/),
   * a visitor is also sent to the language they picked before, or else their browser's language.
   * A language page opened directly (a shared /en/ link, say) always stays put, and crawlers are
   * never redirected, so every page stays reachable.
   */
  function preferredLang() {
    var fromUrl = new URLSearchParams(root.location.search).get('lang');
    if (i18n.LANGS.indexOf(fromUrl) !== -1) return fromUrl;
    var isHome = lang === 'ko' && root.location.pathname === '/';
    if (!isHome || BOT.test(root.navigator.userAgent)) return lang;
    var stored = readStoredLang();
    if (i18n.LANGS.indexOf(stored) !== -1) return stored;
    return core.resolveLang(root.navigator.language);
  }

  function redirectToPreferredLang() {
    var wanted = preferredLang();
    var target = wanted !== lang && pageFor(wanted);
    if (!target) return false;
    root.location.replace(target + root.location.hash);
    return true;
  }

  /* Show "Show more" only on reviews whose text is actually cut off. */
  function revealMoreButtons() {
    document.querySelectorAll('[data-clamp]').forEach(function (p) {
      var isCut = p.scrollHeight > p.clientHeight + 1;
      p.nextElementSibling.hidden = !isCut;
    });
  }

  function bindGalleries() {
    document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
      var track = gallery.querySelector('.gallery__track');
      var dots = gallery.querySelectorAll('.gallery__dot');
      track.addEventListener('scroll', function () {
        var index = Math.round(track.scrollLeft / track.clientWidth);
        dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === index); });
      }, { passive: true });
    });
  }

  /* A reviewer photo that fails to load is replaced by the reviewer's initial. */
  function bindAvatarFallbacks() {
    document.querySelectorAll('.avatar img').forEach(function (img) {
      var showInitial = function () { img.parentElement.textContent = img.getAttribute('data-initial'); };
      if (img.complete && img.naturalWidth === 0) { showInitial(); return; }
      img.addEventListener('error', showInitial, { once: true });
    });
  }

  function stepGallery(button) {
    var track = button.closest('[data-gallery]').querySelector('.gallery__track');
    var step = Number(button.getAttribute('data-gallery-step'));
    track.scrollBy({ left: step * track.clientWidth, behavior: 'smooth' });
  }

  function toggleReview(button) {
    var text = button.previousElementSibling;
    var isOpen = text.classList.toggle('is-open');
    button.textContent = t(isOpen ? 'reviews.less' : 'reviews.more');
  }

  function copyAddress(button) {
    var address = button.getAttribute('data-copy');
    if (!root.navigator.clipboard) return;
    root.navigator.clipboard.writeText(address).then(function () {
      button.lastChild.textContent = t('location.copied');
      root.setTimeout(function () { button.lastChild.textContent = t('location.copy'); }, COPIED_RESET_MS);
    }, function () {
      button.lastChild.textContent = address;
    });
  }

  /* Counts a click to Airbnb in the Google Sheet. sendBeacon survives the page opening Airbnb and never blocks the link. */
  function logClick(link) {
    var url = document.documentElement.getAttribute('data-click-log');
    var message = core.clickMessage({ stay: link.getAttribute('data-stay'), track: link.getAttribute('data-track') }, lang);
    if (!url || !message) return;
    try {
      if (root.navigator.sendBeacon && root.navigator.sendBeacon(url, message)) return;
      root.fetch(url, { method: 'POST', body: message, mode: 'no-cors', keepalive: true }).catch(function () {});
    } catch (err) { /* counting must never get in the way of booking */ }
  }

  /* The map is fetched only when a visitor opens it. "toggle" does not bubble, so it is caught on the way down. */
  function loadMap(event) {
    var frame = event.target.open && event.target.querySelector('[data-map]');
    if (!frame || frame.firstChild) return;
    var map = document.createElement('iframe');
    map.src = frame.getAttribute('data-map');
    map.title = frame.getAttribute('data-title');
    map.referrerPolicy = 'no-referrer-when-downgrade';
    frame.appendChild(map);
  }

  /* Language links are ordinary links; remembering the choice keeps later visits in that language. */
  function chooseLang(link) {
    storeLang(link.getAttribute('data-lang'));
  }

  var CLICK_HANDLERS = [
    ['[data-lang]', chooseLang],
    ['[data-track]', logClick],
    ['[data-gallery-step]', stepGallery],
    ['[data-more]', toggleReview],
    ['[data-copy]', copyAddress]
  ];

  function onClick(event) {
    for (var i = 0; i < CLICK_HANDLERS.length; i += 1) {
      var el = event.target.closest(CLICK_HANDLERS[i][0]);
      if (el) { CLICK_HANDLERS[i][1](el); return; }
    }
  }

  function init() {
    if (redirectToPreferredLang()) return;
    bindGalleries();
    bindAvatarFallbacks();
    document.addEventListener('click', onClick);
    document.addEventListener('toggle', loadMap, true);
    root.addEventListener('resize', revealMoreButtons);
    root.requestAnimationFrame(revealMoreButtons);
  }

  document.addEventListener('DOMContentLoaded', init);
})(this);
