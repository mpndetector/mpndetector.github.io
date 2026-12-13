/* App: renders window.DW_DATA into #app (all text via textContent), then starts the kit.
   Order matters: render first so reveal and parallax find their elements, then motion, sound, transitions, controls. */
(function (root) {
  'use strict';
  var DW = root.DW, D = root.DW_DATA, C = root.DW_CONFIG || {}, el = DW.ui.el, app = document.getElementById('app');
  function sectionHead(s) {
    var f = document.createDocumentFragment();
    if (s.eyebrow) f.appendChild(el('p', { class: 'eyebrow' }, s.eyebrow));
    if (s.kind !== 'abstract') f.appendChild(el('h2', {}, s.title));
    if (s.intro) f.appendChild(el('p', { class: 'muted' }, s.intro));
    return f;
  }
  var RENDER = {
    cards: function (s, w) { var g = el('div', { class: 'dw-grid' }); s.items.forEach(function (it) { var c = el('article', { class: 'dw-card', 'data-reveal': '' }); if (it.tag) c.appendChild(el('span', { class: 'dw-tag' }, it.tag)); c.appendChild(el('h3', {}, it.title)); c.appendChild(el('p', {}, it.text)); g.appendChild(c); }); w.appendChild(g); },
    timeline: function (s, w) { var ol = el('ol', { class: 'dw-timeline' }); s.items.forEach(function (it) { var li = el('li', { 'data-reveal': '' }); li.appendChild(el('time', {}, it.when)); li.appendChild(el('h3', {}, it.title)); li.appendChild(el('p', {}, it.text)); ol.appendChild(li); }); w.appendChild(ol); },
    chart: function (s, w) { DW.ui.chart(w, s.chart); if (s.chart.illustrative) w.appendChild(el('p', { class: 'muted' }, 'Illustrative placeholder values, not measurements.')); if (s.after) w.appendChild(el('p', { class: 'muted', 'data-reveal': '' }, s.after)); },
    figures: function (s, w) {
      var g = el('div', { class: 'mpn-figs' });
      s.items.forEach(function (it, i) {
        var f = el('figure', { class: 'mpn-fig' + (i === 0 ? ' wide' : ''), 'data-reveal': '' }), a = el('a', { href: it.src, 'data-snd': 'open' });
        var img = el('img', { src: it.src, alt: it.alt, loading: 'lazy', decoding: 'async' }); a.appendChild(img); f.appendChild(a);
        f.appendChild(el('figcaption', {}, it.caption)); g.appendChild(f);
      });
      w.appendChild(g);
    },
    tabs: function (s, w) {
      var box = el('div', { class: 'dw-tabs' }), list = el('div', { role: 'tablist', 'aria-label': s.title });
      s.tabs.forEach(function (t, i) { list.appendChild(el('button', { role: 'tab', id: 'tab-' + t.id, 'aria-controls': 'panel-' + t.id, 'aria-selected': String(i === 0), type: 'button' }, t.label)); });
      box.appendChild(list);
      s.tabs.forEach(function (t) { var p = el('div', { role: 'tabpanel', id: 'panel-' + t.id, 'aria-labelledby': 'tab-' + t.id, tabindex: '0' }); p.appendChild(el('p', {}, t.text)); box.appendChild(p); });
      w.appendChild(box); DW.ui.tabs(box);
    },
    abstract: function (s, w) {
      var box = el('div', { class: 'mpn-abstract', 'data-reveal': '' });
      if (s.authors) box.appendChild(el('p', { class: 'mpn-authors' }, s.authors));
      (s.paragraphs || []).forEach(function (p) { box.appendChild(el('p', {}, p)); });
      if (s.keywords) { var k = el('p', { class: 'mpn-keywords' }); k.appendChild(el('strong', {}, 'Keywords: ')); k.appendChild(document.createTextNode(s.keywords)); box.appendChild(k); }
      w.appendChild(box);
    },
    text: function (s, w) { (s.paragraphs || []).forEach(function (p) { w.appendChild(el('p', {}, p)); }); }
  };
  function render() {
    var h = D.hero, hero = el('section', { class: 'dw-hero wrap', id: 'top' });
    hero.appendChild(el('p', { class: 'eyebrow' }, h.eyebrow));
    var t = el('h1', { 'data-depth': '0.06' }, h.title); hero.appendChild(t);
    hero.appendChild(el('p', { class: 'lede', 'data-reveal': '' }, h.lede));
    var act = el('div', { class: 'dw-actions', 'data-reveal': '' });
    h.actions.forEach(function (a) { act.appendChild(el('a', { class: 'dw-btn' + (a.ghost ? ' ghost' : ''), href: a.href, 'data-magnet': '' }, a.label)); });
    hero.appendChild(act);
    if (h.visual) {
      var vf = el('figure', { class: 'mpn-hero-vis', 'data-reveal': '' }), cv = el('canvas', { width: '960', height: '220', role: 'img', 'aria-label': 'Animated three-answer bar: fake chances land in the no, insufficient evidence or yes zone.' });
      vf.appendChild(cv); vf.appendChild(el('figcaption', { class: 'muted' }, h.visual.caption)); hero.appendChild(vf);
    }
    app.appendChild(hero);
    var nav = document.getElementById('dw-nav');
    D.sections.forEach(function (s) {
      var sec = el('section', { class: 'section', id: s.id }), w = el('div', { class: 'wrap' }); w.appendChild(sectionHead(s));
      (RENDER[s.kind] || RENDER.text)(s, w); sec.appendChild(w); app.appendChild(sec);
      nav.appendChild(el('a', { href: '#' + s.id }, s.eyebrow || s.title));
    });
    nav.appendChild(el('a', { href: 'demo/', class: 'mpn-demo-link' }, 'Demo'));
    var f = document.getElementById('dw-footer'); f.appendChild(el('p', {}, D.footer.note));
    D.footer.links.forEach(function (l) { f.appendChild(el('a', { href: l.href }, l.label)); f.appendChild(document.createTextNode(' ')); });
  }
  /* Hero: the three-answer rule drawn live. Fake chances (illustrative, labelled on the page) drop onto a 0-100% bar,
     land in their zone (<=25% no, >=75% yes, otherwise insufficient evidence) and fade. A soft cue plays on a yes or no landing. */
  function heroBar() {
    var cv = document.querySelector('.mpn-hero-vis canvas'); if (!cv) return;
    var cx = cv.getContext('2d'), W = cv.width, H = cv.height, X0 = 40, X1 = W - 40, BY = 150, dots = [], spawn = 0, rnd = DW.motion.pure.rng(11);
    var LOW = 0.25, HIGH = 0.75, cap = 14;
    function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888'; }
    function xOf(p) { return X0 + (X1 - X0) * p; }
    function chance() { var u = rnd(); return u < 0.4 ? 0.04 + rnd() * 0.3 : (u < 0.8 ? 0.66 + rnd() * 0.3 : 0.25 + rnd() * 0.5); }
    function zone(p) { return p <= LOW ? 'no' : (p >= HIGH ? 'yes' : 'mid'); }
    function draw() {
      var ink = css('--ink'), muted = css('--muted'), cNo = css('--accent'), cYes = css('--danger'), cMid = css('--line');
      cx.clearRect(0, 0, W, H); cx.font = '600 17px system-ui, sans-serif'; cx.textAlign = 'center';
      [[0, LOW, cNo, 'No'], [LOW, HIGH, cMid, 'Insufficient evidence'], [HIGH, 1, cYes, 'Yes']].forEach(function (z) {
        cx.globalAlpha = 0.22; cx.fillStyle = z[2]; cx.fillRect(xOf(z[0]), BY - 14, xOf(z[1]) - xOf(z[0]), 28);
        cx.globalAlpha = 1; cx.fillStyle = ink; cx.fillText(z[3], (xOf(z[0]) + xOf(z[1])) / 2, BY + 46);
      });
      cx.font = '14px system-ui, sans-serif'; cx.fillStyle = muted;
      [[0, '0%'], [LOW, '25%'], [HIGH, '75%'], [1, '100%']].forEach(function (t) { cx.fillText(t[1], xOf(t[0]), BY + 70); });
      dots.forEach(function (d) {
        var z = zone(d.p); cx.globalAlpha = Math.max(0, Math.min(1, d.life)); cx.fillStyle = z === 'yes' ? cYes : (z === 'no' ? cNo : muted);
        cx.beginPath(); cx.arc(xOf(d.p), d.y, 9, 0, 6.283); cx.fill();
      });
      cx.globalAlpha = 1;
    }
    DW.motion.ticker({ name: 'hero-bar', el: cv, fn: function (dt) {
      spawn -= dt; if (spawn <= 0 && dots.length < cap) { dots.push({ p: chance(), y: 10, vy: 0, life: 1.6, landed: false }); spawn = 0.7; }
      dots.forEach(function (d) {
        if (!d.landed) { d.vy += 900 * dt; d.y += d.vy * dt; if (d.y >= BY) { d.y = BY; d.landed = true; var z = zone(d.p); if (z !== 'mid' && DW.sound) DW.sound.play('reveal'); } }
        else d.life -= dt * 0.6;
      });
      dots = dots.filter(function (d) { return d.life > 0; }); draw();
    } });
    if (!DW.motion.allowed()) { for (var i = 0; i < 9; i++) dots.push({ p: chance(), y: BY, landed: true, life: 1 }); draw(); }
    root.addEventListener('themechange', draw);
  }
  function currentSection() {
    if (!('IntersectionObserver' in root)) return;
    var links = [].slice.call(document.querySelectorAll('#dw-nav a'));
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)); }); }); }, { rootMargin: '-40% 0px -55% 0px' });
    [].forEach.call(document.querySelectorAll('main section[id]'), function (s) { io.observe(s); });
  }
  try {
    render(); DW.motion.init(); currentSection(); heroBar();
    if (DW.sound) { DW.sound.setPalette(C.palette || 'soft'); DW.sound.setVolume(C.volume == null ? 1 : C.volume); DW.sound.setPad(!!C.pad); DW.sound.autowire(); }
    DW.transitions.autowire(); DW.ui.modals(); DW.controls.init(); DW.theme.init();
  } catch (e) {
    /* Never leave a blank page: show the error plainly and the text version. */
    app.textContent = ''; app.appendChild(el('p', { class: 'wrap section' }, 'Something went wrong drawing this page. The text version still works.')); if (root.console) console.error(e);
  }
})(window);
