/* Line icons (24×24, stroked with currentColor). Original drawings in a thin, rounded style. */
(function (root) {
  'use strict';

  var ICONS = {
    spa: '<path d="M3 13h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M5 13V6a2 2 0 0 1 4 0"/><path d="M12 4c-1 1.5 1 2.5 0 4M16 4c-1 1.5 1 2.5 0 4"/>',
    projector: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m10 8 4 2.5-4 2.5z"/>',
    yard: '<path d="M12 21v-6"/><path d="M7 15h10l-5-11z"/><path d="M3 21h18"/>',
    woodwork: '<path d="m14 4 6 6-3 3-6-6z"/><path d="M11 7 3.5 14.5a2.1 2.1 0 0 0 3 3L14 10"/><path d="M4 21h7"/>',
    ev: '<path d="M13 2 6 13h5l-1 9 7-11h-5z"/>',
    parking: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 17V7h3.5a3 3 0 0 1 0 6H10"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".5"/>',
    kitchen: '<path d="M4 10h16v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M2 10h20M9 6V3M12 6V2M15 6V3"/>',
    ocean: '<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><circle cx="12" cy="7" r="3"/>',
    guests: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    bedroom: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/><path d="M2 21h20M14 12h.01"/>',
    bed: '<path d="M2 18V6M22 18v-5a3 3 0 0 0-3-3H2"/><path d="M2 14h20"/><path d="M5 10V8.5A1.5 1.5 0 0 1 6.5 7h3A1.5 1.5 0 0 1 11 8.5V10"/>',
    bath: '<path d="M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z"/><path d="M6 12V5a2 2 0 0 1 3.5-1.3"/><path d="M7 20l-1 2M17 20l1 2"/>',
    star: '<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z"/>',
    laurel: '<path d="M16 21C10 19 7 13 8.5 5"/><path d="M8.3 8.5C6 8.3 4.5 6.8 4.3 4.8c2.2.2 3.8 1.7 4 3.7zM8.4 12.8c-2.2.4-4.2-.6-5.2-2.4 2.1-.4 4.1.6 5.2 2.4zM10.2 16.6c-2 1-4.2.6-5.6-.9 2-1 4.2-.6 5.6.9zM12.8 19.6c-1.7 1.4-3.9 1.5-5.6.4 1.7-1.4 3.9-1.5 5.6-.4z"/>',
    shield: '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.8 8 10 4.6-1.2 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    /* Simple line drawing of the Airbnb mark, used only on links that book on Airbnb. */
    airbnb: '<path d="M12 3c-1.2 0-1.8.8-2.5 2.2L4.2 16C3 18.5 4.6 21 7 21c1.8 0 3.3-1.2 5-3.2 1.7 2 3.2 3.2 5 3.2 2.4 0 4-2.5 2.8-5L14.5 5.2C13.8 3.8 13.2 3 12 3z"/><path d="M12 17.8c-1.6-2-2.5-3.6-2.5-4.9 0-1.4 1.1-2.3 2.5-2.3s2.5.9 2.5 2.3c0 1.3-.9 2.9-2.5 4.9z"/>',
    medal: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    walk: '<circle cx="13" cy="4" r="2"/><path d="m9 22 2.5-7 2.5 2v5"/><path d="M7 12.5 9 9l4-1 3 3.5 3 1"/><path d="m11.5 15 1.5-7"/>',
    car: '<path d="M5 17h14v-5l-2-5H7l-2 5z"/><path d="M3 12h18"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.5 2.6 3.8 5.8 3.8 9.5s-1.3 6.9-3.8 9.5c-2.5-2.6-3.8-5.8-3.8-9.5S9.5 5.1 12 2.5z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5"/>',
    /* Instagram's own colour app icon: gradient tile with the white camera glyph. Used once per page (the gradient id must stay unique). */
    instagramApp: '<defs><radialGradient id="ig-app-gradient" cx="6.5" cy="25.8" r="25.5" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#fd5"/><stop offset=".1" stop-color="#fd5"/><stop offset=".5" stop-color="#ff543e"/><stop offset="1" stop-color="#c837ab"/></radialGradient></defs>' +
      '<rect x="1" y="1" width="22" height="22" rx="6" fill="url(#ig-app-gradient)" stroke="none"/>' +
      '<rect x="5.5" y="5.5" width="13" height="13" rx="3.8" fill="none" stroke="#fff" stroke-width="1.7"/>' +
      '<circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" stroke-width="1.7"/>' +
      '<circle cx="15.6" cy="8.4" r=".95" fill="#fff" stroke="none"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>'
  };

  function icon(name, extraClass) {
    var cls = 'icon' + (extraClass ? ' ' + extraClass : '');
    return '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  var api = { ICONS: ICONS, icon: icon };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SozemokIcons = api;
})(this);
