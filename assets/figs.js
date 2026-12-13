/* DOM figures: the diagrams and matrices drawn as HTML and inline SVG instead of PNGs, so they follow the theme,
   stay sharp at any size, can be read by a screen reader and respond to the reader.
   Data lives in data.js; all text is set with textContent. Every control is a real button or range input,
   every live readout is aria-live, and animation goes through DW.motion so reduced motion is respected.
   The original PNGs stay in assets/figures/ for the text version and for slides. */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, text) { var e = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text != null) e.textContent = text; return e; }
  function sv(tag, attrs) { var e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  function add(p, c) { p.appendChild(c); return c; }
  function lines(node, text) { String(text).split('\n').forEach(function (t, i) { if (i) node.appendChild(el('br')); node.appendChild(document.createTextNode(t)); }); return node; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function pct(v) { return Math.round(v * 100) + '%'; }

  /* ---------- shared bits ---------- */
  function motionOK() { var m = root.DW && DW.motion; return !!(m && m.state && m.state.enabled && !m.state.reduced); }
  // Tween through DW.motion, with a timer that lands on the final value if frames stall (a background tab, for example).
  function tween(o) {
    if (!(root.DW && DW.motion && DW.motion.tween)) { o.update(o.to, 1); return { cancel: function () {}, finished: Promise.resolve() }; }
    var over = false, h = DW.motion.tween(o), t = setTimeout(function () { if (!over) o.update(o.to, 1); }, (o.dur || 400) + 250);
    h.finished.then(function () { over = true; clearTimeout(t); });
    return { cancel: function () { over = true; clearTimeout(t); h.cancel(); }, finished: h.finished };
  }
  // Numbers count up from zero the first time their figure scrolls into view.
  function countUp(host, spans) {
    function run() { spans.forEach(function (s) { var to = +s.dataset.v; tween({ from: 0, to: to, dur: 900, ease: 'outCubic', update: function (v) { s.textContent = s.dataset.fmt === 'pct' ? Math.round(v) + '%' : String(Math.round(v)); } }); }); }
    if (!motionOK() || !root.IntersectionObserver) return;
    spans.forEach(function (s) { s.textContent = '0'; });
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); run(); } }, { threshold: 0.35 });
    io.observe(host);
  }
  function pills(parent, label, opts, onPick, cls) {
    var g = add(parent, el('div', { class: 'fx-pills ' + (cls || ''), role: 'group', 'aria-label': label }));
    var bs = opts.map(function (o, i) {
      var b = add(g, el('button', { type: 'button', 'aria-pressed': String(i === 0) }, o.label));
      b.addEventListener('click', function () { bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); onPick(o.value, o); });
      return b;
    });
    return g;
  }
  function readout(parent, cls) { return add(parent, el('p', { class: 'fx-read ' + (cls || ''), 'aria-live': 'polite' })); }
  function slider(parent, label, min, max, step, value, fmt, onInput) {
    var w = add(parent, el('label', { class: 'fx-range' })), top = add(w, el('span', { class: 'fx-range-t' }));
    add(top, el('span', {}, label)); var out = add(top, el('output', {}));
    var r = add(w, el('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value) }));
    function upd() { var v = +r.value; out.textContent = fmt(v); r.style.setProperty('--p', ((v - min) / (max - min) * 100).toFixed(1) + '%'); onInput(v); }
    r.addEventListener('input', upd);
    return { input: r, set: function (v) { r.value = String(v); upd(); }, init: upd };
  }
  function toggle(parent, label, on, onChange) {
    var b = add(parent, el('button', { type: 'button', class: 'fx-toggle', 'aria-pressed': String(on) }));
    add(b, el('i', { 'aria-hidden': 'true' })); add(b, el('span', {}, label));
    b.addEventListener('click', function () { var v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); onChange(v); });
    return { el: b, set: function (v) { b.setAttribute('aria-pressed', String(v)); onChange(v); } };
  }
  function answerChip(parent) { return add(parent, el('span', { class: 'fx-chip' })); }
  function setChip(c, kind, text) { c.className = 'fx-chip ' + kind; c.textContent = text; }

  /* ---------- data map: samples per group in each dataset ---------- */
  function dataMap(host, d) {
    var max = 0; d.rows.forEach(function (r) { d.cols.forEach(function (c) { if (r.counts[c]) max = Math.max(max, r.counts[c]); }); });
    var groups = []; d.rows.forEach(function (r) { if (groups.indexOf(r.group) < 0) groups.push(r.group); });
    var bar = add(host, el('div', { class: 'fx-bar' }));
    var info = null, current = 'all', nums = [], trs = [];
    function summary(g) {
      var rows = d.rows.filter(function (r) { return g === 'all' || r.group === g; });
      var tot = 0, h = 0; rows.forEach(function (r) { d.cols.forEach(function (c) { var v = r.counts[c] || 0; tot += v; if (c === 'healthy') h += v; }); });
      return (g === 'all' ? 'All datasets' : g) + ': ' + rows.length + ' dataset' + (rows.length === 1 ? '' : 's') + ', ' + tot + ' samples (' + h + ' healthy, ' + (tot - h) + ' MPN). Hover or tab to a cell for details.';
    }
    pills(bar, 'Show datasets', [{ label: 'All', value: 'all' }].concat(groups.map(function (g) { return { label: g, value: g }; })), function (g) {
      current = g; trs.forEach(function (t) { t.tr.classList.toggle('dim', g !== 'all' && t.group !== g); }); info.textContent = summary(g);
    });
    var wrap = add(host, el('div', { class: 'fx-scroll' })), t = add(wrap, el('table', { class: 'fx-map' }));
    add(t, el('caption', { class: 'sr-only' }, d.title));
    var hr = add(add(t, el('thead')), el('tr')); add(hr, el('th', { scope: 'col' }, 'Dataset'));
    var colHeads = d.cols.map(function (c) { return add(hr, el('th', { scope: 'col' }, c)); }); add(hr, el('th', { scope: 'col' }, 'Total')); add(hr, el('th', { scope: 'col', class: 'role' }, 'Used for'));
    var tb = add(t, el('tbody')), group = null;
    function light(ci, tr) {
      [].forEach.call(t.querySelectorAll('.hl'), function (x) { x.classList.remove('hl'); });
      t.classList.toggle('hovering', !!tr);
      if (tr) tr.classList.add('hl');
      if (ci != null) { colHeads[ci].classList.add('hl'); [].forEach.call(t.querySelectorAll('td[data-c="' + ci + '"]'), function (x) { x.classList.add('hl'); }); }
    }
    d.rows.forEach(function (r) {
      if (r.group !== group) { group = r.group; var g = add(tb, el('tr', { class: 'grp' })); add(g, el('th', { colspan: String(d.cols.length + 3), scope: 'colgroup' }, group)); trs.push({ tr: g, group: group }); }
      var tr = add(tb, el('tr')), th = add(tr, el('th', { scope: 'row', tabindex: '0' })); add(th, el('b', {}, r.name)); add(th, el('small', {}, r.acc));
      trs.push({ tr: tr, group: r.group });
      var total = 0;
      d.cols.forEach(function (c, ci) {
        var v = r.counts[c], td = add(tr, el('td', { class: v ? 'n ' + (c === 'healthy' ? 'h' : 'm') : 'n', 'data-c': String(ci) }));
        if (v) {
          total += v; td.tabIndex = 0; td.style.setProperty('--a', (0.18 + 0.62 * Math.sqrt(v / max)).toFixed(2));
          var s = add(td, el('span', { 'data-v': String(v) }, String(v))); nums.push(s);
          var msg = r.name + ' (' + r.acc + '): ' + v + ' ' + c + ' sample' + (v === 1 ? '' : 's') + '. ' + r.role + '.';
          td.setAttribute('aria-label', msg);
          var on = function () { light(ci, tr); info.textContent = msg; };
          td.addEventListener('mouseenter', on); td.addEventListener('focus', on);
        } else add(td, el('span', { class: 'sr-only' }, 'none'));
      });
      var tt = add(tr, el('td', { class: 'tot' })); if (total) { var s2 = add(tt, el('span', { 'data-v': String(total) }, String(total))); nums.push(s2); } else tt.textContent = '–';
      add(tr, el('td', { class: 'role' }, r.role));
      var rowMsg = r.name + ' (' + r.acc + '): ' + (total ? total + ' samples. ' : 'no group counts. ') + r.role + '.';
      var onRow = function () { light(null, tr); info.textContent = rowMsg; };
      th.addEventListener('mouseenter', onRow); th.addEventListener('focus', onRow);
    });
    t.addEventListener('mouseleave', function () { light(null, null); info.textContent = summary(current); });
    info = readout(host); info.textContent = summary('all');
    if (d.notes) add(host, el('p', { class: 'fx-foot' }, d.notes));
    countUp(host, nums);
  }

  /* ---------- confusion matrices: true group x tool's answer ---------- */
  function confusion(host, list) {
    var heads = ['No', 'Insufficient evidence', 'Yes'], mode = 'count', cells = [];
    var bar = add(host, el('div', { class: 'fx-bar' }));
    pills(bar, 'Show cells as', [{ label: 'Patients', value: 'count' }, { label: '% of true group', value: 'pct' }], function (v) {
      mode = v; cells.forEach(function (c) { var to = v === 'pct' ? c.p : c.v; c.s.dataset.fmt = v === 'pct' ? 'pct' : ''; var from = +c.s.dataset.v; c.s.dataset.v = String(to);
        tween({ from: from, to: to, dur: 450, ease: 'outCubic', update: function (x) { c.s.textContent = Math.round(x) + (v === 'pct' ? '%' : ''); } }); });
    });
    var grid = add(host, el('div', { class: 'fx-cm-grid' }));
    list.forEach(function (m) {
      var max = Math.max.apply(null, m.healthy.concat(m.mpn)) || 1, total = sum(m.healthy) + sum(m.mpn);
      var answered = m.healthy[0] + m.healthy[2] + m.mpn[0] + m.mpn[2], right = m.healthy[0] + m.mpn[2];
      var base = answered ? 'Answered ' + answered + ' of ' + total + '; right ' + right + ' of ' + answered + ' when it answered.' : 'Answered 0 of ' + total + ': every patient was held back as insufficient evidence.';
      var fig = add(grid, el('figure', { class: 'fx-cm', 'data-reveal': '' }));
      add(fig, el('h4', {}, m.title));
      var t = add(fig, el('table', {})); add(t, el('caption', { class: 'sr-only' }, m.title + ': rows are the true group, columns the tool\'s answer'));
      var hr = add(add(t, el('thead')), el('tr')); add(hr, el('td'));
      heads.forEach(function (h) { add(hr, el('th', { scope: 'col' }, h)); });
      var tb = add(t, el('tbody')), info;
      [['Healthy', m.healthy, 'healthy people'], ['MPN', m.mpn, 'MPN patients']].forEach(function (row) {
        var tr = add(tb, el('tr')), n = sum(row[1]); add(tr, el('th', { scope: 'row' }, row[0]));
        row[1].forEach(function (v, j) {
          var right = (row[0] === 'Healthy' && j === 0) || (row[0] === 'MPN' && j === 2), wrong = (row[0] === 'Healthy' && j === 2) || (row[0] === 'MPN' && j === 0);
          var td = add(tr, el('td', { class: right ? 'right' : wrong ? 'wrong' : 'mid', tabindex: '0' })); td.style.setProperty('--a', (v ? 0.12 + 0.78 * v / max : 0).toFixed(2));
          var p = n ? Math.round(100 * v / n) : 0, s = add(td, el('span', { 'data-v': String(v) }, String(v)));
          cells.push({ s: s, v: v, p: p });
          var verdict = right ? 'right' : wrong ? 'wrong' : 'held back, not counted as an error';
          var msg = v + ' of ' + n + ' ' + row[2] + ' (' + p + '%) got "' + heads[j] + '": ' + verdict + '.';
          td.setAttribute('aria-label', msg);
          var on = function () { info.textContent = msg; info.className = 'fx-read small ' + (right ? 'ok' : wrong ? 'bad' : ''); };
          td.addEventListener('mouseenter', on); td.addEventListener('focus', on);
        });
      });
      info = readout(fig, 'small'); info.textContent = base;
      t.addEventListener('mouseleave', function () { info.textContent = base; info.className = 'fx-read small'; });
      add(fig, el('figcaption', {}, m.caption + ' ' + total + ' patients.'));
      countUp(fig, [].slice.call(t.querySelectorAll('td span')));
    });
    add(host, el('p', { class: 'fx-foot' }, 'Rows: true group. Columns: the tool\'s answer. Green cells are right answers, red cells wrong ones, grey cells abstentions; darker means more patients. Hover or tab to a cell to read it.'));
  }

  /* ---------- patient flow chart, with a "follow one patient" simulator ---------- */
  var reg = {};
  function key(n, k) { n.setAttribute('data-k', k); (reg[k] = reg[k] || []).push(n); return n; }
  function node(text, cls, k) { var n = lines(el('div', { class: 'fl-node ' + (cls || '') }), text); return k ? key(n, k) : n; }
  function diamond(text, k) { var d = el('div', { class: 'fl-dia' }), i = add(d, el('div', { class: 'fl-dia-in' })); lines(add(i, el('span')), text); return key(d, k); }
  function down(label, k) { var a = el('div', { class: 'fl-down' }); if (label) add(a, el('span', {}, label)); return key(a, k); }
  function side(label, k) { var a = el('div', { class: 'fl-side' }); if (label) add(a, el('span', {}, label)); return key(a, k); }
  function row(main, sideLabel, sideNode, sideKey) {
    var r = el('div', { class: 'fl-row' + (sideNode ? ' has-side' : '') });		// three columns: spacer | main (on the centre line) | side branch
    add(r, el('div', { class: 'fl-pad' }));
    add(add(r, el('div', { class: 'fl-main' })), main);
    if (sideNode) { var a = add(r, el('div', { class: 'fl-aside' })); add(a, side(sideLabel, sideKey)); add(a, sideNode); }
    return r;
  }
  function flow(host) {
    reg = {};
    var sim = add(host, el('div', { class: 'fl-sim' }));
    var head = add(sim, el('div', { class: 'fl-sim-head' }));
    add(head, el('p', { class: 'fl-sim-t' }, 'Follow one patient'));
    var presets = add(head, el('div', { class: 'fx-pills small', role: 'group', 'aria-label': 'Example patients' }));
    var tg = add(sim, el('div', { class: 'fl-sim-tg' })), ctl = add(sim, el('div', { class: 'fl-sim-ctl' }));
    var st = { present: true, missing: 4, chance: 88, agree: true, pv: 74 };
    var present = toggle(tg, 'Data type present', true, function (v) { st.present = v; draw(); });
    var agree = toggle(tg, 'Other data types agree', true, function (v) { st.agree = v; draw(); });
    var sMiss = slider(ctl, 'Missing features', 0, 30, 1, st.missing, function (v) { return v + '%'; }, function (v) { st.missing = v; draw(); });
    var sChance = slider(ctl, 'Step 1 chance of MPN', 0, 100, 1, st.chance, function (v) { return v + '%'; }, function (v) { st.chance = v; draw(); });
    var sPv = slider(ctl, 'Forest votes for PV (rest ET)', 0, 100, 1, st.pv, function (v) { return v + '% PV'; }, function (v) { st.pv = v; draw(); });
    [['Clear yes, PV', { present: true, missing: 4, chance: 88, agree: true, pv: 74 }], ['Unsure', { present: true, missing: 2, chance: 55, agree: true, pv: 50 }],
     ['Clear no', { present: true, missing: 0, chance: 9, agree: true, pv: 50 }], ['Yes, subtype unclear', { present: true, missing: 3, chance: 91, agree: true, pv: 52 }],
     ['Data types disagree', { present: true, missing: 1, chance: 84, agree: false, pv: 70 }], ['Too many gaps', { present: true, missing: 18, chance: 80, agree: true, pv: 70 }],
     ['No data', { present: false, missing: 0, chance: 50, agree: true, pv: 50 }]].forEach(function (p, i) {
      var b = add(presets, el('button', { type: 'button', 'aria-pressed': String(i === 0) }, p[0]));
      b.addEventListener('click', function () {
        [].forEach.call(presets.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var s = p[1]; quiet = true; present.set(s.present); agree.set(s.agree); sMiss.set(s.missing); sChance.set(s.chance); sPv.set(s.pv); quiet = false; draw(true);
      });
    });
    var res = readout(sim, 'fl-res');

    var f = add(host, el('div', { class: 'fl', role: 'img', 'aria-label': 'Flow chart: patient data, check the data type is present, check missing features, step 1 logistic regression, three answers, combine data types, step 2 for a combined yes, report. The simulator above highlights the path of one patient.' }));
    add(f, row(node('Patient\'s data', 'strong', 'start')));
    add(f, down(null, 'd1'));
    add(f, row(diamond('a. Is this data type\npresent?', 'a'), 'no', node('"Not available"\nnever guessed', 'grey', 'na'), 'sa'));
    add(f, down('yes', 'd2'));
    add(f, row(diamond('b. How many features\nare missing?', 'b'), '> 10%', node('Insufficient evidence\nfor this data type', 'grey', 'gaps'), 'sb'));
    add(f, down('≤ 10%', 'd3'));
    var fill = node('Fill gaps with the training median\n(the report says how many)', '', 'fill'); var fillLive = add(fill, el('small', { class: 'fl-live' }));
    add(f, row(fill));
    add(f, down(null, 'd4'));
    var lr = node('c. Step 1 · logistic regression\nchance of MPN', 'blue', 'lr'); var lrLive = add(lr, el('small', { class: 'fl-live' }));
    add(f, row(lr));
    var fan = key(add(f, el('div', { class: 'fl-fan' })), 'fan');
    [['≤ 25%', 'No', 'no'], ['25 to 75%', 'Insufficient evidence', 'mid'], ['≥ 75%', 'Yes', 'yes']].forEach(function (a) {
      var c = add(fan, el('div', { class: 'fl-fan-col' })); var n = key(add(c, el('div', { class: 'fl-node ans ' + a[2] })), 'ans-' + a[2]); add(n, el('small', {}, a[0])); add(n, el('b', {}, a[1]));
    });
    var join = key(add(f, el('div', { class: 'fl-join' })), 'join'); join.setAttribute('aria-hidden', 'true');
    var s2 = el('div', { class: 'fl-step2' });
    var rf = add(s2, node('Step 2 · random forest\n(RNA, MPN patients)', 'green', 'rf'));
    var split = add(s2, el('div', { class: 'fl-split' }));
    add(split, node('≥ 60%\nET or PV', 'green soft', 'named')); add(split, node('< 60%\nunclear', 'grey', 'unclear'));
    var comb = node('Combine the data types the patient has: one answer only if they all agree, otherwise insufficient evidence', 'wide', 'comb'); var combLive = add(comb, el('small', { class: 'fl-live' }));
    var cr = add(f, row(comb, 'combined yes', s2, 'sc')); cr.classList.add('top');
    add(f, down(null, 'd5'));
    var rep = node('One-page report for the doctor\nanswer · chance · data used and missing · top features', 'strong', 'report'); var repLive = add(rep, el('span', { class: 'fl-report' }));
    add(f, row(rep));

    var quiet = false, timers = [];
    function draw(animate) {
      if (quiet) return;
      var path = ['start', 'd1', 'a'], answer, out, chip = 'mid', sub = '';
      if (!st.present) { path.push('sa', 'na'); out = 'Not available: this data type is left out of the report, never guessed.'; answer = 'Not available'; }
      else if (st.missing > 10) { path.push('d2', 'b', 'sb', 'gaps'); out = st.missing + '% of features missing, more than the 10% limit: insufficient evidence for this data type.'; answer = 'Insufficient evidence'; }
      else {
        path.push('d2', 'b', 'd3', 'fill', 'd4', 'lr', 'fan');
        var a = st.chance <= 25 ? 'no' : st.chance >= 75 ? 'yes' : 'mid'; path.push('ans-' + a, 'join', 'comb');
        var combined = a === 'mid' ? 'mid' : st.agree ? a : 'mid';
        if (combined === 'yes') {
          path.push('sc', 'rf'); var top = Math.max(st.pv, 100 - st.pv), name = st.pv >= 60 ? 'PV' : st.pv <= 40 ? 'ET' : null;
          path.push(name ? 'named' : 'unclear'); sub = name ? 'subtype ' + name + ' (' + top + '% of votes)' : 'subtype unclear (' + top + '% < 60%)';
        }
        path.push('d5', 'report');
        answer = combined === 'yes' ? 'Yes, MPN' : combined === 'no' ? 'No' : 'Insufficient evidence';
        chip = combined;
        out = 'Chance ' + st.chance + '% → ' + (a === 'yes' ? 'yes' : a === 'no' ? 'no' : 'insufficient evidence') + ' for this data type' +
          (a !== 'mid' && !st.agree ? ', but another data type disagrees, so the combined answer is insufficient evidence' : '') + '. Report: ' + answer + (sub ? ', ' + sub : '') + '.';
      }
      fillLive.textContent = st.present && st.missing <= 10 ? (st.missing ? st.missing + '% filled for this patient' : 'nothing to fill') : '';
      lrLive.textContent = st.present && st.missing <= 10 ? 'chance ' + st.chance + '%' : '';
      combLive.textContent = st.present && st.missing <= 10 ? (st.agree ? 'all data types agree' : 'data types disagree') : '';
      repLive.textContent = ''; var c = answerChip(repLive); setChip(c, chip === 'yes' ? 'yes' : chip === 'no' ? 'no' : 'mid', answer);
      if (sub) add(repLive, el('small', {}, sub));
      res.textContent = out;
      timers.forEach(clearTimeout); timers = [];
      f.classList.add('sim');
      Object.keys(reg).forEach(function (k) { var i = path.indexOf(k); reg[k].forEach(function (n) { n.classList.toggle('on', i >= 0); n.classList.toggle('off', i < 0); if (animate && motionOK()) { n.classList.remove('lit'); if (i >= 0) timers.push(setTimeout(function () { n.classList.add('lit'); }, 70 * i)); } else n.classList.toggle('lit', i >= 0); }); });
      sPv.input.disabled = !(st.present && st.missing <= 10 && st.chance >= 75 && st.agree);
      agree.el.disabled = !(st.present && st.missing <= 10);
    }
    present.el.addEventListener('click', function () { clearPreset(); }); agree.el.addEventListener('click', function () { clearPreset(); });
    [sMiss, sChance, sPv].forEach(function (s) { s.input.addEventListener('input', clearPreset); });
    function clearPreset() { [].forEach.call(presets.children, function (x) { x.setAttribute('aria-pressed', 'false'); }); }
    quiet = true; sMiss.init(); sChance.init(); sPv.init(); quiet = false; draw(false);
    if (root.IntersectionObserver && motionOK()) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); draw(true); } }, { threshold: 0.3 }); io.observe(f); }
  }

  /* ---------- models figure ---------- */
  var K = 1.875;		// the drawn curve: chance = 1 / (1 + e^(-K * score)), score from -3.2 to 3.2
  function sigX(s) { return 16 + (s + 3.2) / 6.4 * 136; }
  function sigmoid() {
    var s = sv('svg', { viewBox: '0 0 160 110', class: 'fx-sig', 'aria-hidden': 'true' });
    add(s, sv('rect', { x: 16, y: 75, width: 136, height: 21, class: 'band no' })); add(s, sv('rect', { x: 16, y: 8, width: 136, height: 21, class: 'band yes' }));
    add(s, sv('line', { x1: 16, y1: 96, x2: 154, y2: 96, class: 'ax' })); add(s, sv('line', { x1: 16, y1: 96, x2: 16, y2: 8, class: 'ax' }));
    var d = ''; for (var i = 0; i <= 40; i++) { var x = i / 40, y = 1 / (1 + Math.exp(-12 * (x - 0.5))); d += (i ? 'L' : 'M') + (16 + x * 136).toFixed(1) + ',' + (96 - y * 84).toFixed(1); }
    add(s, sv('path', { d: d, class: 'curve' }));
    var t1 = add(s, sv('text', { x: 4, y: 12, class: 'lab' })); t1.textContent = '1'; var t0 = add(s, sv('text', { x: 4, y: 98, class: 'lab' })); t0.textContent = '0';
    var tx = add(s, sv('text', { x: 85, y: 108, class: 'lab mid' })); tx.textContent = 'score';
    var guide = add(s, sv('line', { class: 'guide' })), dot = add(s, sv('circle', { r: 4.5, class: 'dot' }));
    return { svg: s, set: function (score) { var c = 1 / (1 + Math.exp(-K * score)), x = sigX(Math.max(-3.2, Math.min(3.2, score))), y = 96 - c * 84;
      guide.setAttribute('x1', x); guide.setAttribute('x2', x); guide.setAttribute('y1', 96); guide.setAttribute('y2', y); dot.setAttribute('cx', x); dot.setAttribute('cy', y); return c; } };
  }
  function tree(cls) {
    var s = sv('svg', { viewBox: '0 0 64 52', class: 'fx-tree ' + (cls || ''), 'aria-hidden': 'true' });
    var n = [[32, 6], [18, 24], [46, 24], [10, 44], [26, 44], [38, 44], [54, 44]], e = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
    e.forEach(function (p) { add(s, sv('line', { x1: n[p[0]][0], y1: n[p[0]][1], x2: n[p[1]][0], y2: n[p[1]][1] })); });
    n.forEach(function (p, i) { add(s, sv('circle', { cx: p[0], cy: p[1], r: i > 2 ? 5 : 4, class: i > 2 ? 'leaf' : 'split' })); });
    return s;
  }
  function models(host, m) {
    var top = add(host, el('div', { class: 'md-pipe' }));
    add(top, el('p', { class: 'md-pipe-t' }, 'Step 1 pipeline, refitted in every training split; a yes goes on to step 2'));
    var strip = add(top, el('ol', { class: 'md-strip' }));
    var stages = m.pipeline.map(function (p) { return lines(add(strip, el('li', { class: p.key ? 'key' : '' })), p.t); });
    var rule = add(strip, el('li', { class: 'rule' }));
    var ruleParts = [['no', 'No', '≤ 25%'], ['mid', 'Insufficient', '25–75%'], ['yes', 'Yes', '≥ 75%']].map(function (r) { var b = add(rule, el('span', { class: r[0] })); add(b, el('b', {}, r[1])); add(b, el('small', {}, r[2])); return b; });
    stages.push(rule);
    // a pulse runs along the pipeline once when it scrolls into view, and again on hover
    function pulse() { if (!motionOK()) return; stages.forEach(function (s, i) { setTimeout(function () { s.classList.add('pulse'); setTimeout(function () { s.classList.remove('pulse'); }, 650); }, i * 160); }); }
    if (root.IntersectionObserver) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); pulse(); } }, { threshold: 0.6 }); io.observe(strip); }
    strip.addEventListener('mouseenter', pulse);
    add(top, el('p', { class: 'md-hint' }, 'Move the sliders in each card: the numbers are illustrative, the rules are the real ones.'));

    var cards = add(host, el('div', { class: 'md-cards' }));
    // ---- logistic regression: feature sliders drive the score, the curve and the answer
    var c1 = add(cards, el('article', { class: 'md-card blue', 'data-reveal': '' }));
    add(c1, el('h4', {}, 'Step 1 · Logistic regression')); add(c1, el('p', { class: 'md-sub' }, 'Healthy or MPN: a weighted sum of the features, turned into a chance'));
    var feats = add(c1, el('div', { class: 'md-feats' })), xs = [1.2, -0.8, 0.9], ws = [], contribs = [];
    var lr = add(c1, el('div', { class: 'md-lr' }));
    var sumBox = add(lr, el('div', { class: 'md-sum' })); add(sumBox, el('span', {}, 'Σ')); var scoreOut = add(sumBox, el('b', {}, '0')); add(sumBox, el('small', {}, 'score'));
    var sg = add(lr, el('div', { class: 'md-sig' })); add(sg, el('small', {}, 'chance of MPN')); var curve = sigmoid(); sg.appendChild(curve.svg);
    var res1 = add(c1, el('div', { class: 'md-res' })); var chanceOut = add(res1, el('b', {}, '')); var chip1 = answerChip(res1);
    function updLR() {
      var score = sum(xs.map(function (x, i) { return x * ws[i]; }));
      contribs.forEach(function (c, i) { var v = xs[i] * ws[i]; c.textContent = (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2); c.className = v >= 0 ? 'pos' : 'neg'; });
      scoreOut.textContent = (score >= 0 ? '+' : '−') + Math.abs(score).toFixed(2);
      var c = curve.set(score), p = Math.round(c * 100); chanceOut.textContent = 'chance ' + p + '%';
      setChip(chip1, p <= 25 ? 'no' : p >= 75 ? 'yes' : 'mid', p <= 25 ? 'No' : p >= 75 ? 'Yes' : 'Insufficient evidence');
      ruleParts.forEach(function (r, i) { r.classList.toggle('now', (i === 0 && p <= 25) || (i === 2 && p >= 75) || (i === 1 && p > 25 && p < 75)); });
    }
    m.features.forEach(function (f, i) {
      if (!f[1]) { add(feats, el('p', { class: 'md-more' }, f[0] + ' work the same way')); return; }
      var w = parseFloat(f[1].replace('−', '-')); ws.push(w);
      var r = add(feats, el('div', { class: 'md-feat' }));
      var lab = add(r, el('span', { class: 'md-fname' })); add(lab, el('span', {}, f[0])); add(lab, el('b', { class: w < 0 ? 'neg' : 'pos' }, 'weight ' + f[1]));
      var k = ws.length - 1;
      var inp = add(r, el('input', { type: 'range', min: '-2', max: '2', step: '0.1', value: String(xs[k]), 'aria-label': f[0] + ' level (standardised)' }));
      var cv = add(r, el('output', {})); contribs.push(cv);
      function upd() { xs[k] = +inp.value; inp.style.setProperty('--p', ((xs[k] + 2) / 4 * 100).toFixed(1) + '%'); updLR(); }
      inp.addEventListener('input', upd); inp.style.setProperty('--p', ((xs[k] + 2) / 4 * 100).toFixed(1) + '%');
    });
    feats.insertBefore(el('p', { class: 'md-cols' }, 'feature level (standardised) → weight × level'), feats.firstChild);
    updLR();
    add(c1, el('p', { class: 'md-note' }, m.notes[0]));

    // ---- random forest: 500 trees vote; re-sample to see the vote move, 60% rule names the subtype
    var c2 = add(cards, el('article', { class: 'md-card green', 'data-reveal': '' }));
    add(c2, el('h4', {}, 'Step 2 · Random forest')); add(c2, el('p', { class: 'md-sub' }, 'Which subtype, only for patients step 1 calls MPN: 500 trees vote'));
    var waffle = add(c2, el('div', { class: 'md-waffle', role: 'img', 'aria-label': '500 dots, one per tree, coloured by its vote' })), dots = [];
    for (var i = 0; i < 500; i++) dots.push(add(waffle, el('i')));
    var lean = 72;
    var ctl2 = add(c2, el('div', { class: 'md-ctl' }));
    var sLean = slider(ctl2, 'How PV-like the patient looks', 0, 100, 1, lean, function (v) { return v + '%'; }, function (v) { lean = v; vote(); });
    var again = add(ctl2, el('button', { type: 'button', class: 'md-btn' }, 'Re-grow the forest'));
    var voteBox = add(c2, el('div', { class: 'md-vote' })), bars = {};
    ['PV', 'ET'].forEach(function (k) { var r = add(voteBox, el('div')); add(r, el('span', {}, k)); var bar = add(r, el('i')); var o = add(r, el('b', {}, '')); bars[k] = { bar: bar, out: o }; });
    var res2 = add(c2, el('div', { class: 'md-res' })); var chip2 = answerChip(res2);
    function vote() {
      var p = lean / 100, pv = 0;
      dots.forEach(function (d, j) { var v = Math.random() < p; d.className = v ? 'pv' : 'et'; if (v) pv++; d.style.setProperty('--d', (j % 25) * 12 + Math.floor(j / 25) * 6 + 'ms'); });
      var share = Math.round(pv / 5), et = 100 - share;
      bars.PV.bar.style.setProperty('--w', share + '%'); bars.PV.out.textContent = share + '%'; bars.ET.bar.style.setProperty('--w', et + '%'); bars.ET.out.textContent = et + '%';
      if (share >= 60) setChip(chip2, 'ok', 'PV named (' + share + '% of votes)'); else if (et >= 60) setChip(chip2, 'ok', 'ET named (' + et + '% of votes)'); else setChip(chip2, 'mid', 'Subtype unclear (top vote ' + Math.max(share, et) + '% < 60%)');
      if (motionOK()) { waffle.classList.remove('grow'); void waffle.offsetWidth; waffle.classList.add('grow'); }
    }
    again.addEventListener('click', vote); sLean.init();
    add(c2, el('p', { class: 'md-note' }, m.notes[1]));

    // ---- boosted trees: add trees one by one, each closes 5% of the gap
    var c3 = add(cards, el('article', { class: 'md-card orange', 'data-reveal': '' }));
    add(c3, el('h4', {}, 'Appendix · Gradient boosted trees')); add(c3, el('p', { class: 'md-sub' }, 'Tested beside both steps as a check, never used for an answer'));
    var seq = add(c3, el('div', { class: 'md-seq' })), tcols = [];
    [['tree 1', 'errors left', 1], ['tree 2', 'more trees', 2], ['tree 100', '', 100]].forEach(function (t) {
      var col = add(seq, el('div', { class: 'md-tcol' })); col.appendChild(tree('o')); add(col, el('small', {}, t[0])); tcols.push({ col: col, at: t[2] });
      if (t[1]) add(seq, el('span', { class: 'md-arrow' }, t[1]));
    });
    add(c3, el('p', { class: 'md-formula' }, 'score = 0.05 × (tree 1 + … + tree 100)'));
    var nTrees = 1, gap = add(c3, el('div', { class: 'md-gap' }));
    var gRow = add(gap, el('div')); add(gRow, el('span', {}, 'Fit so far')); var gBar = add(gRow, el('i')); var gOut = add(gRow, el('b', {}, ''));
    var ctl3 = add(c3, el('div', { class: 'md-ctl' }));
    var sTrees = slider(ctl3, 'Trees added', 1, 100, 1, nTrees, function (v) { return String(v); }, function (v) { nTrees = v; boost(); });
    var play = add(ctl3, el('button', { type: 'button', class: 'md-btn orange' }, 'Play'));
    function boost() {
      var fit = 1 - Math.pow(0.95, nTrees);
      gBar.style.setProperty('--w', (fit * 100).toFixed(1) + '%'); gOut.textContent = Math.round(fit * 100) + '%';
      tcols.forEach(function (t) { t.col.classList.toggle('dim', nTrees < t.at); });
    }
    sTrees.init();
    var playing = null;
    play.addEventListener('click', function () {
      if (playing) { playing.cancel(); playing = null; play.textContent = 'Play'; return; }
      if (!motionOK()) { sTrees.set(100); return; }
      play.textContent = 'Stop';
      playing = tween({ from: 1, to: 100, dur: 3200, ease: 'linear', update: function (v) { sTrees.set(Math.round(v)); } });
      playing.finished.then(function () { playing = null; play.textContent = 'Play'; });
    });
    var chk = add(c3, el('div', { class: 'md-checks' }));
    add(chk, el('span', {}, 'Step 1 check: beside logistic regression (AUC, calibration)')); add(chk, el('span', {}, 'Step 2 check: beside the forest (balanced accuracy)'));
    add(c3, el('p', { class: 'md-note' }, m.notes[2]));
  }

  root.MPNFig = { dataMap: dataMap, confusion: confusion, flow: flow, models: models };
})(window);
