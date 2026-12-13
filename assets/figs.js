/* DOM figures: the diagrams and matrices drawn as HTML and inline SVG instead of PNGs, so they follow the theme,
   stay sharp at any size and can be read by a screen reader. Data lives in data.js; all text is set with textContent.
   The original PNGs stay in assets/figures/ for the text version and for slides. */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, text) { var e = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text != null) e.textContent = text; return e; }
  function sv(tag, attrs) { var e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  function add(p, c) { p.appendChild(c); return c; }
  function lines(node, text) { String(text).split('\n').forEach(function (t, i) { if (i) node.appendChild(el('br')); node.appendChild(document.createTextNode(t)); }); return node; }

  /* ---------- data map: samples per group in each dataset ---------- */
  function dataMap(host, d) {
    var max = 0; d.rows.forEach(function (r) { d.cols.forEach(function (c) { if (r.counts[c]) max = Math.max(max, r.counts[c]); }); });
    var wrap = add(host, el('div', { class: 'fx-scroll' })), t = add(wrap, el('table', { class: 'fx-map' }));
    add(t, el('caption', { class: 'sr-only' }, d.title));
    var hr = add(add(t, el('thead')), el('tr')); add(hr, el('th', { scope: 'col' }, 'Dataset'));
    d.cols.forEach(function (c) { add(hr, el('th', { scope: 'col' }, c)); }); add(hr, el('th', { scope: 'col', class: 'role' }, 'Used for'));
    var tb = add(t, el('tbody')), group = null;
    d.rows.forEach(function (r) {
      if (r.group !== group) { group = r.group; var g = add(tb, el('tr', { class: 'grp' })); add(g, el('th', { colspan: String(d.cols.length + 2), scope: 'colgroup' }, group)); }
      var tr = add(tb, el('tr')), th = add(tr, el('th', { scope: 'row' })); add(th, el('b', {}, r.name)); add(th, el('small', {}, r.acc));
      d.cols.forEach(function (c) {
        var v = r.counts[c], td = add(tr, el('td', { class: v ? 'n ' + (c === 'healthy' ? 'h' : 'm') : 'n' }));
        if (v) { td.style.setProperty('--a', (0.18 + 0.62 * Math.sqrt(v / max)).toFixed(2)); add(td, el('span', {}, String(v))); }
        else add(td, el('span', { class: 'sr-only' }, 'none'));
      });
      add(tr, el('td', { class: 'role' }, r.role));
    });
    if (d.notes) add(host, el('p', { class: 'fx-foot' }, d.notes));
  }

  /* ---------- confusion matrices: true group x tool's answer ---------- */
  function confusion(host, list) {
    var grid = add(host, el('div', { class: 'fx-cm-grid' }));
    var heads = ['No', 'Insufficient evidence', 'Yes'];
    list.forEach(function (m) {
      var max = Math.max.apply(null, m.healthy.concat(m.mpn)) || 1, total = m.healthy.concat(m.mpn).reduce(function (a, b) { return a + b; }, 0);
      var fig = add(grid, el('figure', { class: 'fx-cm', 'data-reveal': '' }));
      add(fig, el('h4', {}, m.title));
      var t = add(fig, el('table', {})); add(t, el('caption', { class: 'sr-only' }, m.title + ': rows are the true group, columns the tool\'s answer'));
      var hr = add(add(t, el('thead')), el('tr')); add(hr, el('td'));
      heads.forEach(function (h) { add(hr, el('th', { scope: 'col' }, h)); });
      var tb = add(t, el('tbody'));
      [['Healthy', m.healthy], ['MPN', m.mpn]].forEach(function (row) {
        var tr = add(tb, el('tr')); add(tr, el('th', { scope: 'row' }, row[0]));
        row[1].forEach(function (v, j) {
          var right = (row[0] === 'Healthy' && j === 0) || (row[0] === 'MPN' && j === 2), wrong = (row[0] === 'Healthy' && j === 2) || (row[0] === 'MPN' && j === 0);
          var td = add(tr, el('td', { class: right ? 'right' : wrong ? 'wrong' : 'mid' })); td.style.setProperty('--a', (v ? 0.12 + 0.78 * v / max : 0).toFixed(2));
          add(td, el('span', {}, String(v)));
        });
      });
      add(fig, el('figcaption', {}, m.caption + ' ' + total + ' patients.'));
    });
    add(host, el('p', { class: 'fx-foot' }, 'Rows: true group. Columns: the tool\'s answer. Green cells are right answers, red cells wrong ones, grey cells abstentions; darker means more patients.'));
  }

  /* ---------- patient flow chart ---------- */
  function node(text, cls) { return lines(el('div', { class: 'fl-node ' + (cls || '') }), text); }
  function diamond(text) { var d = el('div', { class: 'fl-dia' }), i = add(d, el('div', { class: 'fl-dia-in' })); lines(add(i, el('span')), text); return d; }
  function down(label) { var a = el('div', { class: 'fl-down' }); if (label) add(a, el('span', {}, label)); return a; }
  function side(label) { var a = el('div', { class: 'fl-side' }); if (label) add(a, el('span', {}, label)); return a; }
  function row(main, sideLabel, sideNode) {
    var r = el('div', { class: 'fl-row' + (sideNode ? ' has-side' : '') });		// three columns: spacer | main (on the centre line) | side branch
    add(r, el('div', { class: 'fl-pad' }));
    add(add(r, el('div', { class: 'fl-main' })), main);
    if (sideNode) { var a = add(r, el('div', { class: 'fl-aside' })); add(a, side(sideLabel)); add(a, sideNode); }
    return r;
  }
  function flow(host) {
    var f = add(host, el('div', { class: 'fl', role: 'img', 'aria-label': 'Flow chart: patient data, check the data type is present, check missing features, step 1 logistic regression, three answers, combine data types, step 2 for a combined yes, report.' }));
    add(f, row(node('Patient\'s data', 'strong')));
    add(f, down());
    add(f, row(diamond('a. Is this data type\npresent?'), 'no', node('"Not available"\nnever guessed', 'grey')));
    add(f, down('yes'));
    add(f, row(diamond('b. How many features\nare missing?'), '> 10%', node('Insufficient evidence\nfor this data type', 'grey')));
    add(f, down('≤ 10%'));
    add(f, row(node('Fill gaps with the training median\n(the report says how many)')));
    add(f, down());
    add(f, row(node('c. Step 1 · logistic regression\nchance of MPN', 'blue')));
    var fan = add(f, el('div', { class: 'fl-fan' }));
    [['≤ 25%', 'No', 'no'], ['25 to 75%', 'Insufficient evidence', 'mid'], ['≥ 75%', 'Yes', 'yes']].forEach(function (a) {
      var c = add(fan, el('div', { class: 'fl-fan-col' })); var n = add(c, el('div', { class: 'fl-node ans ' + a[2] })); add(n, el('small', {}, a[0])); add(n, el('b', {}, a[1]));
    });
    var join = add(f, el('div', { class: 'fl-join' })); join.setAttribute('aria-hidden', 'true');
    var s2 = el('div', { class: 'fl-step2' });
    add(s2, node('Step 2 · random forest\n(RNA, MPN patients)', 'green'));
    var split = add(s2, el('div', { class: 'fl-split' }));
    add(split, node('≥ 60%\nET or PV', 'green soft')); add(split, node('< 60%\nunclear', 'grey'));
    var comb = add(f, row(node('Combine the data types the patient has: one answer only if they all agree, otherwise insufficient evidence', 'wide'), 'combined yes', s2)); comb.classList.add('top');
    add(f, down());
    add(f, row(node('One-page report for the doctor\nanswer · chance · data used and missing · top features', 'strong')));
  }

  /* ---------- models figure ---------- */
  function sigmoid() {
    var s = sv('svg', { viewBox: '0 0 160 110', class: 'fx-sig', 'aria-hidden': 'true' });
    add(s, sv('line', { x1: 16, y1: 96, x2: 154, y2: 96, class: 'ax' })); add(s, sv('line', { x1: 16, y1: 96, x2: 16, y2: 8, class: 'ax' }));
    var d = ''; for (var i = 0; i <= 40; i++) { var x = i / 40, y = 1 / (1 + Math.exp(-12 * (x - 0.5))); d += (i ? 'L' : 'M') + (16 + x * 136).toFixed(1) + ',' + (96 - y * 84).toFixed(1); }
    add(s, sv('path', { d: d, class: 'curve' }));
    add(s, sv('rect', { x: 16, y: 75, width: 136, height: 21, class: 'band no' })); add(s, sv('rect', { x: 16, y: 8, width: 136, height: 21, class: 'band yes' }));
    var t1 = add(s, sv('text', { x: 4, y: 12, class: 'lab' })); t1.textContent = '1'; var t0 = add(s, sv('text', { x: 4, y: 98, class: 'lab' })); t0.textContent = '0';
    var tx = add(s, sv('text', { x: 85, y: 108, class: 'lab mid' })); tx.textContent = 'score';
    return s;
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
    m.pipeline.forEach(function (p) { lines(add(strip, el('li', { class: p.key ? 'key' : '' })), p.t); });
    var rule = add(strip, el('li', { class: 'rule' }));
    [['no', 'No', '≤ 25%'], ['mid', 'Insufficient', '25–75%'], ['yes', 'Yes', '≥ 75%']].forEach(function (r) { var b = add(rule, el('span', { class: r[0] })); add(b, el('b', {}, r[1])); add(b, el('small', {}, r[2])); });
    var cards = add(host, el('div', { class: 'md-cards' }));
    // logistic regression
    var c1 = add(cards, el('article', { class: 'md-card blue', 'data-reveal': '' }));
    add(c1, el('h4', {}, 'Step 1 · Logistic regression')); add(c1, el('p', { class: 'md-sub' }, 'Healthy or MPN: a weighted sum of the features, turned into a chance'));
    var lr = add(c1, el('div', { class: 'md-lr' })), fl = add(lr, el('ul', { class: 'md-feats' }));
    m.features.forEach(function (f) { var li = add(fl, el('li')); add(li, el('span', {}, f[0])); if (f[1]) add(li, el('b', { class: f[1][0] === '−' ? 'neg' : 'pos' }, f[1])); });
    var sum = add(lr, el('div', { class: 'md-sum' })); add(sum, el('span', {}, 'Σ')); add(sum, el('small', {}, 'score'));
    var sg = add(lr, el('div', { class: 'md-sig' })); add(sg, el('small', {}, 'chance of MPN')); sg.appendChild(sigmoid());
    add(c1, el('p', { class: 'md-note' }, m.notes[0]));
    // random forest
    var c2 = add(cards, el('article', { class: 'md-card green', 'data-reveal': '' }));
    add(c2, el('h4', {}, 'Step 2 · Random forest')); add(c2, el('p', { class: 'md-sub' }, 'Which subtype, only for patients step 1 calls MPN: 500 trees vote'));
    add(c2, el('div', { class: 'md-src' }, 'MPN training patients · each tree gets a random resample'));
    var forest = add(c2, el('div', { class: 'md-forest' }));
    [['tree 1', 'PV'], ['tree 2', 'PV'], ['…', ''], ['tree 500', 'ET']].forEach(function (t) {
      var col = add(forest, el('div', { class: 'md-tcol' }));
      if (t[1]) { col.appendChild(tree('g')); add(col, el('small', {}, t[0])); add(col, el('b', {}, t[1])); } else add(col, el('span', { class: 'md-dots' }, '…'));
    });
    var vote = add(c2, el('div', { class: 'md-vote' }));
    [['PV', 70], ['ET', 30]].forEach(function (v) { var r = add(vote, el('div')); add(r, el('span', {}, v[0])); var bar = add(r, el('i')); bar.style.setProperty('--w', v[1] + '%'); add(r, el('b', {}, v[1] + '%')); });
    add(c2, el('p', { class: 'md-note' }, m.notes[1]));
    // boosted trees
    var c3 = add(cards, el('article', { class: 'md-card orange', 'data-reveal': '' }));
    add(c3, el('h4', {}, 'Appendix · Gradient boosted trees')); add(c3, el('p', { class: 'md-sub' }, 'Tested beside both steps as a check, never used for an answer'));
    var seq = add(c3, el('div', { class: 'md-seq' }));
    [['tree 1', 'errors left'], ['tree 2', 'more trees'], ['tree 100', '']].forEach(function (t) {
      var col = add(seq, el('div', { class: 'md-tcol' })); col.appendChild(tree('o')); add(col, el('small', {}, t[0]));
      if (t[1]) add(seq, el('span', { class: 'md-arrow' }, t[1]));
    });
    add(c3, el('p', { class: 'md-formula' }, 'score = 0.05 × (tree 1 + … + tree 100)'));
    var chk = add(c3, el('div', { class: 'md-checks' }));
    add(chk, el('span', {}, 'Step 1 check: beside logistic regression (AUC, calibration)')); add(chk, el('span', {}, 'Step 2 check: beside the forest (balanced accuracy)'));
    add(c3, el('p', { class: 'md-note' }, m.notes[2]));
  }

  root.MPNFig = { dataMap: dataMap, confusion: confusion, flow: flow, models: models };
})(window);
