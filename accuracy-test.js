/* Accuracy-module tests. Run with: node accuracy-test.js (also called by test.js). */
const A = require('./accuracy.js');

let fails = 0;
function ok(name, cond, extra) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : ''));
  if (!cond) fails++;
}
function row(cyl, est, truth, opts) {
  return Object.assign({ time: '2026-12-20T10:00:00Z', cyl, est, truth, taps: 10, lo: Math.max(0, est - 5), hi: Math.min(100, est + 5), gross: 15.3 + truth / 100 * 14.2, tare: 15.3, cap: 14.2 }, opts || {});
}
const near = (a, b, eps) => Math.abs(a - b) <= (eps == null ? 1e-9 : eps);

// 1. Ground truth from the scale.
ok('truth 50% from 22.4 kg gross, 15.3 kg tare, 14.2 kg net', near(A.truthPct(22.4, 15.3, 14.2), 50, 1e-9));
ok('gross below tare is rejected', A.truthPct(15, 15.3, 14.2) === null);
ok('overfill clamps to 100%', A.truthPct(40, 15.3, 14.2) === 100);
ok('missing weight is rejected', A.truthPct(null, 15.3, 14.2) === null);

// 2. Point metrics on six single-test cylinders.
{
  const truth = [10, 20, 30, 50, 70, 90], err = [0, 2, 4, 6, 8, 10];
  const rows = truth.map((t, i) => row('C' + i, t + err[i], t));
  const a = A.assess(rows);
  const m = a.metrics;
  ok('six cylinders counted', a.nCylinders === 6 && a.nTests === 6, JSON.stringify({ n: a.nCylinders, t: a.nTests }));
  ok('MAE is 5 pp', near(m.mae, 5));
  ok('RMSE is sqrt(220/6)', near(m.rmse, Math.sqrt(220 / 6), 1e-9));
  ok('bias is +5 pp', near(m.bias, 5));
  ok('median absolute error is 5 pp', near(m.medianAE, 5));
  ok('all six are within +/-10 pp', m.within10 === 6 && m.within15 === 6);
  ok('six is below the claim gate', a.claim === 'insufficient');
}

// 3. Repeat takes on one cylinder never count as extra cylinders.
{
  const rows = [
    row('A', 60, 50), row('A', 40, 50),
    row('B', 55, 50)
  ];
  const a = A.assess(rows);
  ok('two cylinders, three tests', a.nCylinders === 2 && a.nTests === 3);
  ok('repeat takes stay in one cluster', a.clusters.find(c => c.id === 'A').n === 2);
  ok('MAE uses all tests, 8.3 pp', near(a.metrics.mae, 25 / 3, 1e-9));
  ok('still insufficient with two cylinders', a.claim === 'insufficient');
}

// 4. Eleven labelled cylinders is still not enough.
{
  const rows = [5, 15, 30, 40, 50, 60, 70, 80, 85, 90, 95].map((t, i) => row('C' + i, t + 5, t));
  const a = A.assess(rows);
  ok('eleven cylinders are refused', a.claim === 'insufficient' && a.nCylinders === 11);
}

// 5. Twelve cylinders covering low, mid and high with 5 pp error pass the target.
{
  const truth = [5, 15, 30, 40, 50, 60, 70, 80, 85, 88, 92, 95];
  const rows = truth.map((t, i) => row('C' + i, t + 5, t));
  const a = A.assess(rows);
  ok('twelve covered cylinders meet the target', a.claim === 'met', a.headline);
  ok('band coverage is 2 low, 5 mid, 5 high',
    a.bands.low.cylinders === 2 && a.bands.mid.cylinders === 5 && a.bands.high.cylinders === 5,
    JSON.stringify(a.bands));
  ok('95% CI is tight around 5', a.ci && near(a.ci.mae[0], 5) && near(a.ci.mae[1], 5));
}

// 6. A 15 pp bias is reported as missing the target, not rounded into a pass.
{
  const truth = [5, 15, 25, 30, 40, 50, 60, 70, 75, 80, 82, 85];
  const rows = truth.map((t, i) => row('C' + i, t + 15, t));
  const a = A.assess(rows);
  ok('fifteen pp error misses the target', a.claim === 'missed', a.headline);
  ok('missed detail quotes the MAE', /MAE 15/.test(a.detail), a.detail);
}

// 7. Twelve cylinders all in the mid band do not prove range coverage.
{
  const rows = Array.from({ length: 12 }, (_, i) => row('C' + i, 55, 50));
  const a = A.assess(rows);
  ok('mid-only coverage is refused', a.claim === 'insufficient');
  ok('refusal explains the missing bands', a.reasons.some(r => /under 25%/.test(r)), a.reasons.join(' | '));
}

// 8. One cylinder logged twelve times is one cylinder.
{
  const rows = Array.from({ length: 12 }, (_, i) => row('SAME', 55, 50, { time: '2026-12-' + String(i + 1).padStart(2, '0') + 'T10:00:00Z' }));
  const a = A.assess(rows);
  ok('twelve takes on one cylinder give n=1', a.nCylinders === 1 && a.nTests === 12);
  ok('one cylinder cannot pass the gate', a.claim === 'insufficient');
}

// 9. Unlabelled tests are shown but excluded from the accuracy claim.
{
  const good = [5, 15, 30, 40, 50, 60, 70, 80, 85, 88, 92, 95].map((t, i) => row('C' + i, t + 5, t));
  const bad = Array.from({ length: 20 }, (_, i) => row('', 90, 10));
  const a = A.assess(good.concat(bad));
  ok('unlabelled tests are counted separately', a.nUnlabelledTests === 20);
  ok('unlabelled error does not leak into MAE', near(a.metrics.mae, 5));
  ok('claim uses labelled cylinders only', a.claim === 'met' && a.nCylinders === 12);
}

// 10. Deterministic bootstrap, and truth can be derived from weights.
{
  const rows = [5, 15, 30, 40, 50, 60, 70, 80, 85, 88, 92, 95].map((t, i) => row('C' + i, t + 4, t));
  const a = A.assess(rows), b = A.assess(rows);
  ok('bootstrap is deterministic', JSON.stringify(a.ci) === JSON.stringify(b.ci));
  const derived = A.assess([{ cyl: 'W', est: 55, taps: 10, gross: 15.3 + 0.5 * 14.2, tare: 15.3, cap: 14.2 }]);
  ok('truth is derived from gross/tare/cap', derived.nTests === 1 && near(derived.metrics.bias, 5));
}

// 11. Stated range coverage is reported honestly.
{
  const rows = [
    row('R1', 50, 50, { lo: 45, hi: 55 }),
    row('R2', 50, 62, { lo: 45, hi: 55 })
  ];
  const a = A.assess(rows);
  ok('range hits are 1 of 2', a.rangeCoverage.n === 2 && a.rangeCoverage.hits === 1);
  ok('low range coverage raises a warning', a.warnings.some(w => /stated/.test(w)), a.warnings.join(' | '));
}

// 12. Empty input fails closed.
{
  const a = A.assess([]);
  ok('empty log is insufficient', a.claim === 'insufficient' && a.nCylinders === 0 && a.metrics === null);
}

// 13. Weight-only records are kept but never used as accuracy samples.
{
  const truth = [5, 15, 30, 40, 50, 60, 70, 80, 85, 88, 92, 95];
  const base = truth.map((t, i) => row('C' + i, t + 5, t));
  const weightOnly = [
    { cyl: 'W1', gross: 15.3 + 0.40 * 14.2, tare: 15.3, cap: 14.2 },
    { cyl: 'W2', est: '', gross: 15.3 + 0.70 * 14.2, tare: 15.3, cap: 14.2 }
  ];
  const a = A.assess(base.concat(weightOnly));
  ok('two weight-only records are counted', a.nTruthOnlyTests === 2, String(a.nTruthOnlyTests));
  ok('weight-only records do not change MAE', near(a.metrics.mae, 5));
  ok('weight-only records do not add cylinders', a.nCylinders === 12);
  ok('weight-only records do not block a valid claim', a.claim === 'met');
  ok('detail mentions the unused weight-only rows', /weight-only/.test(a.detail), a.detail);
}

// 14. A manual reading is accepted without taps, and a 0% reading is not mistaken for "missing".
{
  const manual = [{ cyl: 'M1', est: 0, truth: 0, taps: null, src: 'manual' }];
  const a = A.assess(manual);
  ok('a 0% estimate is a real sample', a.nTests === 1 && a.nTruthOnlyTests === 0);
  ok('zero error is measured', a.metrics && near(a.metrics.mae, 0));
  ok('manual rows are flagged', a.nManualTests === 1);
  ok('manual rows raise a verification warning', a.warnings.some(w => /entered manually/.test(w)), a.warnings.join(' | '));
}

// 15. Relaxed mode shows a provisional figure from one cylinder; strict mode still refuses.
{
  const one = A.assess([row('C1', 45, 40)], { mode: 'relaxed' });
  ok('relaxed mode does not require 12 cylinders', one.claim === 'met' && one.nCylinders === 1);
  ok('relaxed mode is marked provisional', one.provisional === true && /Provisional/.test(one.headline), one.headline);
  const bad = A.assess([row('C1', 60, 40)], { mode: 'relaxed' });
  ok('relaxed mode still reports a miss', bad.claim === 'missed');
  const strict = A.assess([row('C1', 45, 40)]);
  ok('strict mode still refuses one cylinder', strict.claim === 'insufficient');
}

console.log(fails ? '\naccuracy tests: ' + fails + ' failure(s)' : '\naccuracy tests: all passed');
module.exports = fails;
if (require.main === module) process.exit(fails ? 1 : 0);
