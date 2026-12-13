/* App: renders window.DW_DATA as an academic project page (all text via textContent), then starts the kit.
   Order matters: render first so reveal and parallax find their elements, then motion, sound, transitions, controls. */
(function (root) {
  'use strict';
  var DW = root.DW, D = root.DW_DATA, C = root.DW_CONFIG || {}, el = DW.ui.el, app = document.getElementById('app');
  var NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) { var e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  function add(parent, child) { parent.appendChild(child); return child; }
  function section(id, title, nav) {
    var s = el('section', { class: 'ap-section', id: id }), w = add(s, el('div', { class: 'ap-wrap' }));
    add(w, el('h2', { class: 'ap-title', 'data-reveal': '' }, title));
    if (nav) add(document.getElementById('dw-nav'), el('a', { href: '#' + id }, nav));
    app.appendChild(s); return w;
  }
  function figure(parent, f, cls) {
    var fig = add(parent, el('figure', { class: 'ap-fig ' + (cls || ''), 'data-reveal': '' }));
    var a = add(fig, el('a', { href: f.src, class: 'ap-fig-img', 'data-snd': 'open' }));
    add(a, el('img', { src: f.src, alt: f.alt, loading: 'lazy', decoding: 'async' }));
    if (f.caption) add(fig, el('figcaption', {}, f.caption));
    return fig;
  }
  var ICON = {
    play: 'M8 5.5v13l11-6.5z',
    quote: 'M7 7h4v4H8.5c0 2 1 3 2.5 3.5V16c-3-.5-4-3-4-6V7zm7 0h4v4h-2.5c0 2 1 3 2.5 3.5V16c-3-.5-4-3-4-6V7z',
    doc: 'M7 3.5h7l4 4v13H7zM14 3.5v4h4M9.5 12h6M9.5 15h6M9.5 18h4'
  };
  function icon(name) { var s = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }); s.appendChild(svg('path', { d: ICON[name] || ICON.doc })); return s; }

  function hero() {
    var h = D.hero, s = el('header', { class: 'ap-hero', id: 'top' }), w = add(s, el('div', { class: 'ap-wrap' }));
    add(w, el('p', { class: 'ap-venue' }, h.venue));
    var t = add(w, el('h1', { class: 'ap-h1' })); add(t, el('span', { class: 'ap-name' }, h.title + ': ')); add(t, document.createTextNode(h.subtitle));
    var au = add(w, el('p', { class: 'ap-authors' }));
    h.authors.forEach(function (a, i) { if (i) au.appendChild(document.createTextNode(',  ')); add(au, el('span', {}, a.name)); add(au, el('sup', {}, a.aff)); });
    var af = add(w, el('p', { class: 'ap-aff' })); h.affiliations.forEach(function (a, i) { add(af, el('sup', {}, String(i + 1))); af.appendChild(document.createTextNode(a)); });
    var l = add(w, el('div', { class: 'ap-links' }));
    h.links.forEach(function (k) { var a = add(l, el('a', { class: 'ap-pill', href: k.href, 'data-magnet': '' })); a.appendChild(icon(k.icon)); add(a, el('span', {}, k.label)); });
    // teaser: rotating ring of keywords around the live three-answer bar
    var tz = add(w, el('figure', { class: 'ap-teaser', 'data-reveal': '' })), ring = add(tz, el('div', { class: 'ap-ring' }));
    var rs = svg('svg', { viewBox: '0 0 400 400', class: 'ap-ring-text', 'aria-hidden': 'true' });
    rs.appendChild(svg('path', { id: 'ap-circle', d: 'M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0', fill: 'none' }));
    var tx = svg('text', {}), tp = svg('textPath', { href: '#ap-circle', textLength: '1100', lengthAdjust: 'spacing' }); tp.textContent = h.ring; tx.appendChild(tp); rs.appendChild(tx); ring.appendChild(rs);
    var core = add(ring, el('div', { class: 'ap-ring-core' }));
    add(core, el('canvas', { width: '520', height: '300', role: 'img', 'aria-label': 'Animated three-answer bar: illustrative chances land in the no, insufficient evidence or yes zone.' }));
    add(core, el('p', { class: 'ap-illus' }, 'Illustrative: random chances, not patients'));
    add(tz, el('figcaption', {}, h.teaserCaption));
    app.appendChild(s);
  }

  function abstract() {
    var w = section('abstract', 'Abstract', 'Abstract');
    add(w, el('p', { class: 'ap-abstract', 'data-reveal': '' }, D.abstract));
    var k = add(w, el('p', { class: 'ap-keywords', 'data-reveal': '' })); add(k, el('strong', {}, 'Keywords: ')); k.appendChild(document.createTextNode(D.keywords));
    var g = add(w, el('div', { class: 'ap-tldr' }));
    D.tldr.forEach(function (c) { var a = add(g, el('article', { class: 'ap-card', 'data-reveal': '' })); add(a, el('span', { class: 'ap-tag' }, c.tag)); add(a, el('h3', {}, c.title)); add(a, el('p', {}, c.text)); });
  }

  function data() {
    var w = section('data', 'The Data', 'Data'), d = D.data;
    figure(w, d.figure, 'wide');
    add(w, el('p', { class: 'ap-body', 'data-reveal': '' }, d.intro));
    var ul = add(w, el('ul', { class: 'ap-list', 'data-reveal': '' }));
    d.items.forEach(function (it) { var li = add(ul, el('li')); add(li, el('strong', {}, it.name)); li.appendChild(document.createTextNode(' — ' + it.text)); });
    add(w, el('p', { class: 'ap-note', 'data-reveal': '' }, d.note));
  }

  function method() {
    var w = section('method', 'Methodology', 'Method'), m = D.method;
    figure(w, m.figure, 'flow');
    add(w, el('p', { class: 'ap-lead', 'data-reveal': '' }, m.text));
    figure(w, m.models, 'wide');
  }

  function results() {
    var w = section('results', 'Results', 'Results'), r = D.results;
    add(w, el('p', { class: 'ap-lead', 'data-reveal': '' }, r.intro));
    var bar = add(w, el('div', { class: 'ap-switch-row', 'data-reveal': '' }));
    add(bar, el('span', { class: 'ap-switch-label' }, 'Performance:'));
    var sw = add(bar, el('div', { class: 'ap-switch', role: 'tablist', 'aria-label': 'Results table' }));
    var panels = [];
    r.tabs.forEach(function (t, i) {
      var b = add(sw, el('button', { type: 'button', role: 'tab', id: 'rt-' + t.id, 'aria-controls': 'rp-' + t.id, 'aria-selected': String(i === 0), tabindex: i ? '-1' : '0' }, t.label));
      var p = add(w, el('div', { class: 'ap-panel', role: 'tabpanel', id: 'rp-' + t.id, 'aria-labelledby': 'rt-' + t.id, tabindex: '0' }));
      if (i) p.hidden = true;
      add(p, el('h3', { class: 'ap-panel-title' }, t.title));
      var sc = add(p, el('div', { class: 'ap-table-wrap' })), tb = add(sc, el('table', { class: 'ap-table' }));
      var tr = add(add(tb, el('thead')), el('tr')); t.head.forEach(function (c) { add(tr, el('th', { scope: 'col' }, c)); });
      var body = add(tb, el('tbody'));
      t.rows.forEach(function (row) { var rr = add(body, el('tr', row.used ? { class: 'used' } : {})); row.cells.forEach(function (c, j) { add(rr, el(j ? 'td' : 'th', j ? {} : { scope: 'row' }, c)); }); });
      add(p, el('p', { class: 'ap-note' }, t.note + ' Highlighted: the model the tool uses.'));
      panels.push({ b: b, p: p });
      b.addEventListener('click', function () { select(i, true); });
    });
    function select(i, focus) {
      panels.forEach(function (x, k) { x.b.setAttribute('aria-selected', String(k === i)); x.b.tabIndex = k === i ? 0 : -1; x.p.hidden = k !== i; });
      if (focus) panels[i].b.focus();
      DW.sound && DW.sound.play('whoosh');
    }
    sw.addEventListener('keydown', function (e) {
      var i = panels.findIndex(function (x) { return x.b.getAttribute('aria-selected') === 'true'; });
      if (e.key === 'ArrowRight') { select((i + 1) % panels.length, true); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { select((i + panels.length - 1) % panels.length, true); e.preventDefault(); }
    });
    add(w, el('h3', { class: 'ap-sub', 'data-reveal': '' }, 'Answers given, as confusion matrices'));
    var g = add(w, el('div', { class: 'ap-grid2' }));
    r.figures.forEach(function (f) { figure(g, f); });
  }

  /* Example carousel: synthetic cases (assets/cases.js), model in use vs appendix model. */
  function examples() {
    var cases = root.MPN_CASES || []; if (!cases.length) return;
    var w = section('examples', 'Example Cases', 'Examples');
    add(w, el('p', { class: 'ap-lead', 'data-reveal': '' }, D.examples.intro));
    var card = add(w, el('div', { class: 'ap-case', 'aria-live': 'polite', 'data-reveal': '' })), nav = add(w, el('div', { class: 'ap-case-nav' }));
    var prev = add(nav, el('button', { type: 'button', class: 'ap-btn' }, '← Previous')), count = add(nav, el('span', { class: 'ap-count' })), next = add(nav, el('button', { type: 'button', class: 'ap-btn primary' }, 'Next →'));
    var i = 0;
    function pct(p) { return Math.round(p * 100) + '%'; }
    function ans(a) { return a === 'yes' ? 'Yes' : a === 'no' ? 'No' : 'Insufficient evidence'; }
    function cls(a) { return a === 'yes' ? 'yes' : a === 'no' ? 'no' : 'mid'; }
    function model(parent, title, key, c) {
      var m = add(parent, el('div', { class: 'ap-model' }));
      add(m, el('h4', {}, title));
      c.parts.forEach(function (p) {
        var r = add(m, el('div', { class: 'ap-out' })); add(r, el('span', { class: 'ap-out-k' }, p.data));
        if (p.missing) { add(r, el('span', { class: 'ap-out-v muted' }, 'not available')); return; }
        var v = add(r, el('span', { class: 'ap-out-v' })); add(v, el('b', { class: 'ans ' + cls(p[key].answer) }, ans(p[key].answer))); v.appendChild(document.createTextNode(' · chance ' + pct(p[key].p)));
      });
      return m;
    }
    function draw() {
      var c = cases[i]; card.textContent = '';
      add(card, el('span', { class: 'ap-tag strong' }, c.kind));
      var sc = add(card, el('p', { class: 'ap-scene' })); add(sc, el('strong', {}, 'Case: ')); add(sc, el('em', {}, c.scene));
      var gt = add(card, el('div', { class: 'ap-truth' })); add(gt, el('span', {}, 'Ground truth (synthetic label)')); add(gt, el('b', {}, c.truth));
      var cols = add(card, el('div', { class: 'ap-models' }));
      var used = model(cols, 'Logistic regression · used', 'logistic', c);
      var comb = add(used, el('div', { class: 'ap-out final' })); add(comb, el('span', { class: 'ap-out-k' }, 'Combined')); var cv = add(comb, el('span', { class: 'ap-out-v' })); add(cv, el('b', { class: 'ans ' + cls(c.combined) }, ans(c.combined)));
      var st = add(used, el('div', { class: 'ap-out final' })); add(st, el('span', { class: 'ap-out-k' }, 'Subtype (step 2)')); add(st, el('span', { class: 'ap-out-v' }, c.subtype));
      var votes = c.parts.filter(function (p) { return p.votes && Object.keys(p.votes).length; })[0];
      if (votes) {
        var vb = add(used, el('div', { class: 'ap-votes' }));
        Object.keys(votes.votes).forEach(function (k) { var row = add(vb, el('div', { class: 'ap-vote' })); add(row, el('span', {}, k)); var bar = add(row, el('i')); bar.style.setProperty('--w', pct(votes.votes[k])); add(row, el('span', {}, pct(votes.votes[k]))); });
      }
      model(cols, 'Random forest · appendix only', 'forest', c);
      count.textContent = (i + 1) + ' / ' + cases.length; prev.disabled = i === 0; next.disabled = i === cases.length - 1;
    }
    prev.addEventListener('click', function () { if (i > 0) { i--; draw(); } });
    next.addEventListener('click', function () { if (i < cases.length - 1) { i++; draw(); } });
    draw();
  }

  function limitations() {
    var w = section('limitations', 'Limitations');
    var ul = add(w, el('ul', { class: 'ap-list', 'data-reveal': '' })); D.limitations.forEach(function (t) { add(ul, el('li', {}, t)); });
  }

  function bibtex() {
    var w = section('bibtex', 'BibTeX');
    var box = add(w, el('div', { class: 'ap-bib', 'data-reveal': '' })), pre = add(box, el('pre', {})); add(pre, el('code', {}, D.bibtex));
    var b = add(box, el('button', { type: 'button', class: 'ap-btn small', 'data-snd': 'none' }, 'Copy'));
    b.addEventListener('click', function () {
      var done = function () { DW.ui.toast('BibTeX copied.'); };
      if (navigator.clipboard) navigator.clipboard.writeText(D.bibtex).then(done, function () { DW.ui.toast('Copy failed: select the text instead.', 'error'); });
      else DW.ui.toast('Copy is not available here: select the text instead.', 'error');
    });
  }

  function render() {
    hero(); abstract(); data(); method(); results(); examples(); limitations(); bibtex();
    var f = document.getElementById('dw-footer'); f.appendChild(el('p', {}, D.footer.note));
    D.footer.links.forEach(function (l) { f.appendChild(el('a', { href: l.href }, l.label)); f.appendChild(document.createTextNode(' ')); });
    var top = el('a', { class: 'ap-top', href: '#top', 'aria-label': 'Back to top' }); var s = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); s.appendChild(svg('path', { d: 'M6 14.5l6-6 6 6' })); top.appendChild(s); document.body.appendChild(top);
    var onScroll = function () { top.classList.toggle('on', root.scrollY > 600); }; root.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* Teaser: the three-answer rule drawn live. Illustrative chances drop onto a 0-100% bar, land in their zone
     (<=25% no, >=75% yes, otherwise insufficient evidence) and fade. A soft cue plays on a yes or no landing. */
  function heroBar() {
    var cv = document.querySelector('.ap-ring-core canvas'); if (!cv) return;
    var cx = cv.getContext('2d'), W = cv.width, H = cv.height, X0 = 30, X1 = W - 30, BY = 170, dots = [], spawn = 0, rnd = DW.motion.pure.rng(11);
    var LOW = 0.25, HIGH = 0.75, cap = 12;
    function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888'; }
    function xOf(p) { return X0 + (X1 - X0) * p; }
    function chance() { var u = rnd(); return u < 0.4 ? 0.04 + rnd() * 0.2 : (u < 0.8 ? 0.77 + rnd() * 0.2 : 0.3 + rnd() * 0.4); }
    function zone(p) { return p <= LOW ? 'no' : (p >= HIGH ? 'yes' : 'mid'); }
    function draw() {
      var ink = css('--ink'), muted = css('--muted'), cNo = css('--ans-no'), cYes = css('--ans-yes'), cMid = css('--ans-mid');
      cx.clearRect(0, 0, W, H); cx.textAlign = 'center';
      [[0, LOW, cNo, 'No'], [LOW, HIGH, cMid, 'Insufficient'], [HIGH, 1, cYes, 'Yes']].forEach(function (z) {
        cx.globalAlpha = 0.35; cx.fillStyle = z[2]; cx.fillRect(xOf(z[0]), BY - 13, xOf(z[1]) - xOf(z[0]), 26);
        cx.globalAlpha = 1; cx.fillStyle = ink; cx.font = '600 19px system-ui, sans-serif'; cx.fillText(z[3], (xOf(z[0]) + xOf(z[1])) / 2, BY + 48);
      });
      cx.font = '15px system-ui, sans-serif'; cx.fillStyle = muted;
      [[0, '0%'], [LOW, '25%'], [HIGH, '75%'], [1, '100%']].forEach(function (t) { cx.fillText(t[1], xOf(t[0]), BY + 74); });
      dots.forEach(function (d) {
        var z = zone(d.p); cx.globalAlpha = Math.max(0, Math.min(1, d.life)); cx.fillStyle = z === 'yes' ? cYes : (z === 'no' ? cNo : muted);
        cx.beginPath(); cx.arc(xOf(d.p), d.y, 10, 0, 6.283); cx.fill();
      });
      cx.globalAlpha = 1;
    }
    DW.motion.ticker({ name: 'hero-bar', el: cv, fn: function (dt) {
      spawn -= dt; if (spawn <= 0 && dots.length < cap) { dots.push({ p: chance(), y: 12, vy: 0, life: 1.6, landed: false }); spawn = 0.8; }
      dots.forEach(function (d) {
        if (!d.landed) { d.vy += 900 * dt; d.y += d.vy * dt; if (d.y >= BY) { d.y = BY; d.landed = true; if (zone(d.p) !== 'mid' && DW.sound) DW.sound.play('reveal'); } }
        else d.life -= dt * 0.6;
      });
      dots = dots.filter(function (d) { return d.life > 0; }); draw();
    } });
    if (!DW.motion.allowed()) { for (var k = 0; k < 8; k++) dots.push({ p: chance(), y: BY, landed: true, life: 1 }); draw(); }
    root.addEventListener('themechange', draw);
  }

  function currentSection() {
    if (!('IntersectionObserver' in root)) return;
    var links = [].slice.call(document.querySelectorAll('#dw-nav a'));
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)); }); }); }, { rootMargin: '-40% 0px -55% 0px' });
    [].forEach.call(document.querySelectorAll('main section[id]'), function (s) { io.observe(s); });
  }
  try {
    render(); add(document.getElementById('dw-nav'), el('a', { href: 'demo/' }, 'Demo'));
    DW.motion.init(); currentSection(); heroBar();
    if (DW.sound) { DW.sound.setPalette(C.palette || 'soft'); DW.sound.setVolume(C.volume == null ? 1 : C.volume); DW.sound.setPad(!!C.pad); DW.sound.autowire(); }
    DW.transitions.autowire(); DW.ui.modals(); DW.controls.init(); DW.theme.init();
  } catch (e) {
    /* Never leave a blank page: show the error plainly and the text version. */
    app.textContent = ''; app.appendChild(el('p', { class: 'ap-wrap' }, 'Something went wrong drawing this page. The text version still works.')); if (root.console) console.error(e);
  }
})(window);
