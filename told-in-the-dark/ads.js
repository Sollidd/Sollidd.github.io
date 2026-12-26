// The same Adsterra codes as the other games live in banner.html (320x50) and banner-big.html (300x250).
// Small: title and pause screens. Big: once, after an ending. Never during play or before a retry.
const ADS = { small: true, big: true };
const adAt = {};
window.advert = function (id, big) {
  const e = document.getElementById(id); if (!e || !(big ? ADS.big : ADS.small)) return;
  if (!big && !e.hidden && performance.now() - (adAt[id] || -1e9) < 60000) return; adAt[id] = performance.now();
  const f = document.createElement('iframe'); f.width = big ? 300 : 320; f.height = big ? 250 : 50; f.title = 'Advert'; f.setAttribute('scrolling', 'no');
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'); f.src = big ? 'banner-big.html' : 'banner.html';
  e.replaceChildren('Advert', f); e.hidden = false;
};
addEventListener('message', m => { if (m.data === 'noad') for (const e of document.querySelectorAll('.ad')) { const f = e.querySelector('iframe'); if (f && f.contentWindow === m.source) { e.hidden = true; e.replaceChildren(); } } });
