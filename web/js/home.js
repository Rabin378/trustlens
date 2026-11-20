// home.js - landing page: hero animation, live numbers, icons, hero form
(function () {
  'use strict';
  var I = TL.I, $ = TL.$;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function put(id, name) { var n = $('#' + id); if (n) n.innerHTML = I[name]; }
  put('ic-link', 'link'); put('ic-news', 'news');
  ['ic1:eye', 'ic2:lock', 'ic3:db', 'ic4:chart', 'ic5:zap', 'ic6:info'].forEach(function (s) { var p = s.split(':'); put(p[0], p[1]); });
  ['hx-i1', 'hx-i2', 'hx-i3'].forEach(function (id) { put(id, 'alert'); });

  // example case file: the gauge sweeps up, the flags appear, the stamp slams in
  var caseEl = $('#hx-case');
  function playCase() {
    caseEl.classList.add('on');
    TL.countUp($('#hx-gval-n'), 92, { decimals: 0 });
  }
  setTimeout(playCase, reduce ? 0 : 500);

  // hero form: the beam sweeps the input, then the real scanner runs the link
  $('#hero-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#hero-url').value.trim();
    if (!v) { window.location.href = '/scanner'; return; }
    var field = $('#hero-field');
    field.classList.remove('scanning'); void field.offsetWidth; field.classList.add('scanning');
    setTimeout(function () { window.location.href = '/scanner?url=' + encodeURIComponent(v); }, reduce ? 0 : 900);
  });

  // live numbers from the database
  TL.api('/api/overview').then(function (o) {
    TL.countUp($('#st-articles'), o.articles);
    TL.countUp($('#st-urls'), o.urls);
    o.best_models.forEach(function (m) {
      var target = m.task === 'phishing' ? '#st-phish' : '#st-news';
      TL.countUp($(target), m.accuracy * 100, { decimals: 1, suffix: '%' });
    });
  }).catch(function () {
    ['#st-articles', '#st-urls', '#st-phish', '#st-news'].forEach(function (s) { $(s).textContent = 'n/a'; });
  });
})();
