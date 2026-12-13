/* Tests for real logic only: the kit's pure helpers, every palette having every cue, and the non-negotiables audit. Run: node tests/site.test.js */
const assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), A = f => require(path.join(root, 'assets', f));
const M = A('motion.js'), U = A('components.js'), Th = A('theme.js');

assert.strictEqual(M.motionAllowed({ enabled: true, reduced: false, hidden: false }), true);
assert.strictEqual(M.motionAllowed({ enabled: true, reduced: true, hidden: false }), false);   // the system wins
assert.strictEqual(M.motionAllowed({ enabled: false, reduced: false, hidden: false }), false);
assert.strictEqual(M.motionAllowed({ enabled: true, reduced: false, hidden: true }), false);
assert.ok(Math.abs(M.ease('outCubic', 1) - 1) < 1e-9 && M.ease('outCubic', 0) === 0);
const F = M.createField({ kind: 'embers', cap: 10, seed: 3 }); F.fill(400, 300, 99);
for (let i = 0; i < 600; i++) F.step(0.016, 400, 300, null);
assert.ok(F.list.length <= 10, 'particle cap holds');


assert.strictEqual(Th.normalize(null), 'auto'); assert.strictEqual(Th.normalize('purple'), 'auto');   // absent or junk means auto
assert.strictEqual(Th.resolve('auto', true), 'dark'); assert.strictEqual(Th.resolve('light', true), 'light');
assert.strictEqual(Th.visibleChange('light', 'auto', false), false);   // auto to light while the system is light: no transition
assert.strictEqual(U.barLayout([1, 2], 100, 100, 10).length, 2);

/* Owner decision (13 Dec 2026): this page has no sound and no sound/motion/effects/quiet controls; animations always run
   (the system reduced-motion setting still wins). The two audit rules that require those controls are waived here, nothing else. */
const WAIVED = [/missing symbol controls/, /AudioContext/];
const { audit } = require('./audit.js'), r = audit(root);
const left = r.results.filter(x => x.level === 'error' && !WAIVED.some(w => w.test(x.msg)));
r.results.filter(x => x.level !== 'pass').forEach(x => console.log(x.level.toUpperCase() + ': ' + x.msg + (WAIVED.some(w => w.test(x.msg)) ? ' (waived)' : '')));
assert.strictEqual(left.length, 0, 'audit errors');
console.log('ok');
