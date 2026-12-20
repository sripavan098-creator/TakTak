'use strict';
/* Tests for train-ai.js. Synthetic taps only: this checks the training and
 * grouped-CV mechanics, not field accuracy. */

const T = require('./core.js');
const TR = require('./train-ai.js');

let fails = 0;
function ok(name, pass, extra) {
  console.log((pass ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : ''));
  if (!pass) fails++;
}

let seed = 42;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const jitter = () => 1 + (rnd() - 0.5) * 0.16;

const fills = [12, 18, 25, 30, 36, 42, 50, 58, 64, 72, 80, 88];
const rawRows = [];
for (let c = 0; c < fills.length; c++) {
  const fill = fills[c], tapCount = 10;
  const boundary = Math.round(fill / 100 * tapCount);
  for (let i = 1; i <= tapCount; i++) {
    const kind = i <= boundary ? 'liquid' : 'hollow';
    const f = T.tapFeatures(T.synthTap(kind, 48000, rnd), 48000);
    rawRows.push({
      cylinder: 'C' + c,
      test: 'T' + c,
      tapIndex: i,
      tapCount,
      fill,
      decay: f.decayMs * jitter(),
      centroid: f.centroidHz * jitter(),
      peak: f.peakHz * jitter()
    });
  }
}

const rows = TR.normalise(rawRows);
ok('labels are derived from fill and tap index', rows.length === rawRows.length && rows.every(r => r.hollow === 0 || r.hollow === 1));

const weights = TR.trainLogistic(rows, { lambda: 0.001 });
ok('training returns four finite weights', weights.length === 4 && weights.every(Number.isFinite), weights.join(', '));

const cv = TR.crossValidate(rows, { folds: 6, lambda: 0.001 });
ok('grouped CV has no cylinder leakage', cv.leak === false);
ok('grouped CV uses six folds', cv.folds === 6);
ok('tap accuracy is high on separable synthetic taps', cv.tap.accuracy >= 0.9, (cv.tap.accuracy * 100).toFixed(1) + '%');
ok('most held-out sweeps are answered', cv.sweep.answered >= 8, cv.sweep.answered + '/' + (cv.sweep.answered + cv.sweep.refused));
ok('held-out sweep MAE is within 10 pp', cv.sweep.mae !== null && cv.sweep.mae <= 10, cv.sweep.mae === null ? 'n/a' : cv.sweep.mae.toFixed(1) + ' pp');

const one = TR.estimateSweep(rows.filter(r => r.test === 'T4'), weights);
ok('a single sweep estimates a percentage', one !== null && Number.isFinite(one.pct), one ? one.pct + '%' : 'refused');

const oneRows = rows.filter(r => r.cylinder === 'C0');
const oneCv = TR.crossValidate(oneRows, { folds: 6 });
ok('one cylinder still trains without held-out CV', oneCv.folds === 0 && oneCv.tap.accuracy >= 0.9, (oneCv.tap.accuracy * 100).toFixed(1) + '%');
ok('the guard warns about missing held-out CV', TR.guardWrite(weights, oneCv).some(w => /no held-out CV/.test(w)), TR.guardWrite(weights, oneCv).join(' | '));

const why = TR.guardWrite(weights, cv);
ok('the write guard accepts a valid 12-cylinder result', why.length === 0, why.join(' | '));
const tooFew = TR.guardWrite(weights, Object.assign({}, cv, { cylinders: 5 }));
ok('the write guard rejects too few cylinders', tooFew.some(w => /only 5 cylinders/.test(w)), tooFew.join(' | '));

console.log(fails ? '\ntrain-ai tests: ' + fails + ' failure(s)' : '\ntrain-ai tests: all passed');
module.exports = fails;
