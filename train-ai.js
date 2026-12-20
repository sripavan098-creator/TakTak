#!/usr/bin/env node
/* Train the experimental tap classifier from a labelled CSV.
 *
 * CSV columns (one row per tap):
 *   cylinder_id,test_id,tap_index,tap_count,decay_ms,centroid_hz,peak_hz,fill_pct,hollow
 *
 * hollow is optional. If omitted it is derived from fill_pct and tap_index for a
 * bottom-to-top sweep: taps at or below round(fill_pct/100*tap_count) are liquid (0),
 * taps above it are hollow (1). fill_pct is required for sweep-level evaluation.
 *
 * Cross-validation is grouped by cylinder_id. A tap from a test cylinder must never
 * appear in the training folds; otherwise the score is leakage, not accuracy.
 *
 * Usage:
 *   node train-ai.js labels.csv
 *   node train-ai.js labels.csv --folds 6 --lambda 0.001 --out ai-weights.json
 *   node train-ai.js labels.csv --write         # write weights (warnings only)
 *   node train-ai.js labels.csv --write --strict # refuse unless the full guard passes
 */
'use strict';

const fs = require('fs');
const path = require('path');

const FEATURES = 4;
const DEFAULT_LAMBDA = 0.001;
const MIN_CYLINDERS = 12;
const MIN_ANSWERED = 3;
const MAX_SWEEP_MAE = 10;
const BASELINE = [1.399, 1.071, 0.946, -21.246];

function num(v) {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
}

function splitCsvLine(line) {
  const out = [];
  let cur = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'));
  if (!lines.length) return [];
  const head = splitCsvLine(lines[0]).map(s => s.trim());
  return lines.slice(1).map(line => {
    const vals = splitCsvLine(line), row = {};
    head.forEach((h, i) => { row[h] = vals[i] === undefined ? '' : vals[i].trim(); });
    return row;
  });
}

function normalise(rows) {
  return rows.map(r => {
    const decay = num(r.decay_ms != null ? r.decay_ms : r.decay);
    const centroid = num(r.centroid_hz != null ? r.centroid_hz : r.centroid);
    const peak = num(r.peak_hz != null ? r.peak_hz : r.peak);
    const fill = num(r.fill_pct != null ? r.fill_pct : r.fill);
    const tapIndex = num(r.tap_index != null ? r.tap_index : r.tapIndex);
    const tapCount = num(r.tap_count != null ? r.tap_count : r.tapCount);
    let hollow = num(r.hollow);
    if (hollow === null && fill !== null && tapIndex !== null && tapCount !== null) {
      const boundary = Math.round(fill / 100 * tapCount);
      hollow = tapIndex > boundary ? 1 : 0;
    }
    if (!(decay > 0) || !(centroid > 0) || !(peak > 0) || hollow === null) return null;
    return {
      cylinder: String(r.cylinder_id || r.cylinder || '').trim() || null,
      test: String(r.test_id || r.test || '').trim() || null,
      tapIndex, tapCount, fill,
      decay, centroid, peak,
      hollow: hollow ? 1 : 0
    };
  }).filter(Boolean);
}

function featurize(r) {
  return [Math.log(Math.max(1, r.decay)), Math.log(Math.max(1, r.centroid)), Math.log(Math.max(1, r.peak)), 1];
}

function sigmoid(z) {
  if (z > 35) return 1 - 1e-12;
  if (z < -35) return 1e-12;
  return 1 / (1 + Math.exp(-z));
}

function dot(w, x) {
  let z = 0;
  for (let i = 0; i < FEATURES; i++) z += w[i] * x[i];
  return z;
}

function predict(w, r) {
  return sigmoid(dot(w, featurize(r)));
}

function loss(w, X, y, lambda) {
  let l = 0;
  for (let i = 0; i < X.length; i++) {
    const p = Math.min(1 - 1e-12, Math.max(1e-12, sigmoid(dot(w, X[i]))));
    l -= y[i] ? Math.log(p) : Math.log(1 - p);
  }
  l /= X.length;
  for (let i = 0; i < FEATURES - 1; i++) l += lambda * w[i] * w[i] / 2;
  return l;
}

function solve4(A, b) {
  const m = A.map((row, i) => row.concat([b[i]]));
  for (let c = 0; c < FEATURES; c++) {
    let pivot = c;
    for (let r = c + 1; r < FEATURES; r++) if (Math.abs(m[r][c]) > Math.abs(m[pivot][c])) pivot = r;
    if (Math.abs(m[pivot][c]) < 1e-12) return null;
    if (pivot !== c) { const t = m[c]; m[c] = m[pivot]; m[pivot] = t; }
    for (let r = 0; r < FEATURES; r++) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      if (!f) continue;
      for (let k = c; k <= FEATURES; k++) m[r][k] -= f * m[c][k];
    }
  }
  return m.map((row, i) => row[FEATURES] / row[i]);
}

function trainLogistic(rows, opts) {
  const o = Object.assign({ lambda: DEFAULT_LAMBDA, iterations: 80, tolerance: 1e-10 }, opts);
  const X = rows.map(featurize), y = rows.map(r => r.hollow);
  if (!rows.length) throw new Error('No training rows');
  if (y.every(v => v === 1) || y.every(v => v === 0)) throw new Error('Training rows need both hollow and liquid taps');
  let w = [0, 0, 0, 0];
  let old = loss(w, X, y, o.lambda);
  for (let it = 0; it < o.iterations; it++) {
    const g = [0, 0, 0, 0];
    const H = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    for (let i = 0; i < X.length; i++) {
      const p = sigmoid(dot(w, X[i]));
      const err = p - y[i];
      const weight = Math.max(0.02, p * (1 - p));
      for (let a = 0; a < FEATURES; a++) {
        g[a] += err * X[i][a];
        for (let b = 0; b < FEATURES; b++) H[a][b] += weight * X[i][a] * X[i][b];
      }
    }
    for (let a = 0; a < FEATURES; a++) {
      g[a] /= X.length;
      H[a][a] += 1e-9;
      if (a < FEATURES - 1) { g[a] += o.lambda * w[a]; H[a][a] += o.lambda; }
    }
    const step = solve4(H, g.map(v => -v));
    if (!step) break;
    let scale = 1, next = w.map((v, i) => v + scale * step[i]);
    let nextLoss = loss(next, X, y, o.lambda);
    for (let tries = 0; nextLoss > old && tries < 20; tries++) {
      scale *= 0.5;
      next = w.map((v, i) => v + scale * step[i]);
      nextLoss = loss(next, X, y, o.lambda);
    }
    w = next;
    if (Math.abs(old - nextLoss) < o.tolerance) break;
    old = nextLoss;
  }
  return w.map(v => +v.toFixed(6));
}

function auc(rows, w) {
  const pairs = rows.map(r => ({ p: predict(w, r), y: r.hollow })).sort((a, b) => a.p - b.p);
  let pos = 0, neg = 0, rank = 1, sumPos = 0;
  for (let i = 0; i < pairs.length;) {
    let j = i;
    while (j + 1 < pairs.length && pairs[j + 1].p === pairs[i].p) j++;
    const avgRank = (i + 1 + j + 1) / 2;
    for (let k = i; k <= j; k++) {
      if (pairs[k].y) { sumPos += avgRank; pos++; } else neg++;
    }
    i = j + 1;
  }
  if (!pos || !neg) return null;
  return (sumPos - pos * (pos + 1) / 2) / (pos * neg);
}

function tapMetrics(rows, w) {
  let correct = 0, pos = 0;
  for (const r of rows) {
    const p = predict(w, r);
    if ((p >= 0.5 ? 1 : 0) === r.hollow) correct++;
    if (r.hollow) pos++;
  }
  return {
    n: rows.length,
    accuracy: rows.length ? correct / rows.length : null,
    auc: auc(rows, w),
    positiveRate: rows.length ? pos / rows.length : null
  };
}

function sweepTests(rows) {
  const groups = new Map();
  for (const r of rows) {
    if (!r.test || r.fill === null) continue;
    if (!groups.has(r.test)) groups.set(r.test, []);
    groups.get(r.test).push(r);
  }
  const out = [];
  for (const [id, taps] of groups) {
    taps.sort((a, b) => (a.tapIndex === null ? 0 : a.tapIndex) - (b.tapIndex === null ? 0 : b.tapIndex));
    const fill = taps.reduce((s, r) => s + r.fill, 0) / taps.length;
    out.push({ id, taps, fill, cylinder: taps[0].cylinder || null });
  }
  return out;
}

function estimateSweep(taps, w, opts) {
  const o = Object.assign({ minTaps: 6, minGap: 0.35, minSeparation: 0.30 }, opts);
  if (taps.length < o.minTaps) return null;
  const p = taps.map(r => predict(w, r));
  let bestK = -1, bestGap = 0;
  for (let k = 1; k < p.length; k++) {
    let lo = 0, hi = 0;
    for (let i = 0; i < k; i++) lo += p[i];
    for (let i = k; i < p.length; i++) hi += p[i];
    lo /= k; hi /= (p.length - k);
    const gap = hi - lo;
    if (gap > bestGap) { bestGap = gap; bestK = k; }
  }
  const sorted = [...p].sort((a, b) => a - b);
  const separation = sorted[Math.floor(3 * p.length / 4)] - sorted[Math.floor(p.length / 4)];
  if (bestK < 0 || bestGap < o.minGap || separation < o.minSeparation) return null;
  return { pct: Math.round(bestK / p.length * 100), boundary: bestK, gap: +bestGap.toFixed(3), separation: +separation.toFixed(3) };
}

function sweepMetrics(rows, w) {
  const tests = sweepTests(rows);
  let answered = 0, refused = 0, abs = 0, bias = 0, max = 0;
  const details = [];
  for (const t of tests) {
    const e = estimateSweep(t.taps, w);
    if (!e) { refused++; details.push({ test: t.id, fill: +t.fill.toFixed(1), refused: true }); continue; }
    const err = e.pct - t.fill;
    answered++; abs += Math.abs(err); bias += err;
    max = Math.max(max, Math.abs(err));
    details.push({ test: t.id, fill: +t.fill.toFixed(1), pct: e.pct, error: +err.toFixed(1), refused: false });
  }
  return {
    tests: tests.length, answered, refused,
    mae: answered ? abs / answered : null,
    bias: answered ? bias / answered : null,
    maxError: answered ? max : null,
    details
  };
}

function groupedFolds(rows, requested) {
  const labelled = rows.filter(r => r.cylinder);
  const cylinders = [...new Set(labelled.map(r => r.cylinder))].sort();
  if (cylinders.length < 2) throw new Error('Grouped CV needs at least two cylinder_id values');
  const k = Math.max(2, Math.min(cylinders.length, requested || Math.min(5, cylinders.length)));
  let seed = 7;
  const order = cylinders.slice();
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const folds = Array.from({ length: k }, () => []);
  order.forEach((c, i) => folds[i % k].push(c));
  const out = [];
  for (const held of folds) {
    if (!held.length) continue;
    const heldSet = new Set(held);
    out.push({
      cylinders: held,
      train: rows.filter(r => r.cylinder && !heldSet.has(r.cylinder)),
      test: rows.filter(r => r.cylinder && heldSet.has(r.cylinder))
    });
  }
  return out;
}

function crossValidate(rows, opts) {
  const o = Object.assign({ folds: 5, lambda: DEFAULT_LAMBDA }, opts);
  let folds;
  try {
    folds = groupedFolds(rows, o.folds);
  } catch (e) {
    const w = trainLogistic(rows, { lambda: o.lambda });
    const tm = tapMetrics(rows, w);
    const sm = sweepMetrics(rows, w);
    const bm = sweepMetrics(rows, BASELINE);
    return {
      folds: 0, leak: false, note: e.message,
      cylinders: new Set(rows.filter(r => r.cylinder).map(r => r.cylinder)).size,
      tap: { n: tm.n, accuracy: tm.accuracy, positiveRate: tm.positiveRate },
      sweep: { answered: sm.answered, refused: sm.refused, mae: sm.mae, bias: sm.bias, maxError: sm.maxError },
      baseline: { answered: bm.answered, refused: bm.refused, mae: bm.mae, bias: bm.bias },
      perFold: []
    };
  }
  let tapN = 0, tapCorrect = 0, tapPos = 0;
  let answered = 0, refused = 0, abs = 0, bias = 0, max = 0;
  let baseAnswered = 0, baseRefused = 0, baseAbs = 0, baseBias = 0;
  let leak = false;
  const perFold = [];
  for (const f of folds) {
    const trainCyl = new Set(f.train.map(r => r.cylinder));
    if (f.test.some(r => trainCyl.has(r.cylinder))) leak = true;
    const w = trainLogistic(f.train, { lambda: o.lambda });
    const tm = tapMetrics(f.test, w);
    tapN += tm.n; tapCorrect += tm.accuracy * tm.n; tapPos += tm.positiveRate * tm.n;
    const sm = sweepMetrics(f.test, w);
    answered += sm.answered; refused += sm.refused;
    for (const d of sm.details) {
      if (d.refused) continue;
      abs += Math.abs(d.error); bias += d.error; max = Math.max(max, Math.abs(d.error));
    }
    const bm = sweepMetrics(f.test, BASELINE);
    baseAnswered += bm.answered; baseRefused += bm.refused;
    for (const d of bm.details) {
      if (d.refused) continue;
      baseAbs += Math.abs(d.error); baseBias += d.error;
    }
    perFold.push({
      heldOut: f.cylinders, trainRows: f.train.length, testRows: f.test.length,
      tapAccuracy: tm.accuracy, auc: tm.auc,
      sweep: { answered: sm.answered, refused: sm.refused, mae: sm.mae },
      baseline: { answered: bm.answered, refused: bm.refused, mae: bm.mae }
    });
  }
  return {
    folds: folds.length,
    leak,
    cylinders: new Set(rows.filter(r => r.cylinder).map(r => r.cylinder)).size,
    tap: { n: tapN, accuracy: tapN ? tapCorrect / tapN : null, positiveRate: tapN ? tapPos / tapN : null },
    sweep: {
      answered, refused,
      mae: answered ? abs / answered : null,
      bias: answered ? bias / answered : null,
      maxError: answered ? max : null
    },
    baseline: {
      answered: baseAnswered, refused: baseRefused,
      mae: baseAnswered ? baseAbs / baseAnswered : null,
      bias: baseAnswered ? baseBias / baseAnswered : null
    },
    perFold
  };
}

function readCsv(file) {
  const text = fs.readFileSync(file, 'utf8');
  return normalise(parseCsv(text));
}

function guardWrite(weights, cv) {
  const why = [];
  if (!weights.every(Number.isFinite)) why.push('weights are not finite');
  if (cv.cylinders < MIN_CYLINDERS) why.push('only ' + cv.cylinders + ' ' + (cv.cylinders === 1 ? 'cylinder' : 'cylinders') + ', need ' + MIN_CYLINDERS);
  if (cv.sweep.answered < MIN_ANSWERED) why.push('only ' + cv.sweep.answered + ' held-out sweeps answered, need ' + MIN_ANSWERED);
  if (cv.sweep.mae === null || cv.sweep.mae > MAX_SWEEP_MAE) why.push('held-out MAE ' + (cv.sweep.mae === null ? 'n/a' : cv.sweep.mae.toFixed(1)) + ' pp, maximum ' + MAX_SWEEP_MAE);
  if (cv.baseline.answered && cv.sweep.mae !== null && cv.sweep.mae > cv.baseline.mae + 0.5) why.push('worse than the current weights (' + cv.sweep.mae.toFixed(1) + ' vs ' + cv.baseline.mae.toFixed(1) + ' pp)');
  if (!cv.folds) why.push('no held-out CV' + (cv.note ? ' (' + cv.note + ')' : ''));
  return why;
}

function writeWeights(file, weights) {
  const src = fs.readFileSync(file, 'utf8');
  const line = 'const W = [' + weights.map(v => +v.toFixed(3)).join(', ') + '];';
  if (!/const W = \[[^\]]*\];/.test(src)) throw new Error('Could not find the W array in ' + file);
  fs.writeFileSync(file, src.replace(/const W = \[[^\]]*\];/, line));
  return line;
}

function main(argv) {
  const args = argv.slice(2);
  const file = args.find(a => !a.startsWith('--'));
  if (!file) {
    console.error('Usage: node train-ai.js labels.csv [--folds 5] [--lambda 0.001] [--out ai-weights.json] [--write]');
    process.exit(2);
  }
  const opt = (name, fallback) => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
  };
  const folds = parseInt(opt('--folds', '5'), 10);
  const lambda = parseFloat(opt('--lambda', String(DEFAULT_LAMBDA)));
  const out = opt('--out', 'ai-weights.json');
  const write = args.includes('--write');
  const strict = args.includes('--strict');
  const rows = readCsv(file);
  if (!rows.length) { console.error('No usable rows in ' + file); process.exit(2); }
  const missingCyl = rows.filter(r => !r.cylinder).length;
  const cv = crossValidate(rows, { folds, lambda });
  const weights = trainLogistic(rows, { lambda });
  const allTap = tapMetrics(rows, weights);
  const allSweep = sweepMetrics(rows, weights);
  const report = {
    trainedAt: new Date().toISOString(),
    source: path.resolve(file),
    rows: rows.length,
    cylinders: cv.cylinders,
    tests: sweepTests(rows).length,
    missingCylinderId: missingCyl,
    lambda,
    weights,
    cv,
    all: { tap: allTap, sweep: allSweep }
  };
  fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
  console.log('rows', rows.length, '| cylinders', cv.cylinders, '| tests', report.tests);
  if (cv.folds) {
    console.log('grouped CV:', cv.folds, 'folds | tap accuracy', cv.tap.accuracy === null ? 'n/a' : (cv.tap.accuracy * 100).toFixed(1) + '%',
      '| sweeps answered', cv.sweep.answered, '/', cv.sweep.answered + cv.sweep.refused,
      '| MAE', cv.sweep.mae === null ? 'n/a' : cv.sweep.mae.toFixed(1) + ' pp');
  } else {
    console.log('grouped CV: not available (' + cv.note + ') | all-data tap accuracy',
      cv.tap.accuracy === null ? 'n/a' : (cv.tap.accuracy * 100).toFixed(1) + '%',
      '| all-data MAE', cv.sweep.mae === null ? 'n/a' : cv.sweep.mae.toFixed(1) + ' pp');
  }
  console.log('baseline :', 'sweeps answered', cv.baseline.answered, '| MAE', cv.baseline.mae === null ? 'n/a' : cv.baseline.mae.toFixed(1) + ' pp');
  console.log('weights  :', weights.join(', '));
  console.log('written  :', out);
  if (write) {
    const why = guardWrite(weights, cv);
    if (why.length) {
      if (strict) {
        console.error('Refusing to update ai.js: ' + why.join('; '));
        process.exit(1);
      }
      console.warn('WARNING: writing with unresolved checks: ' + why.join('; '));
    }
    console.log('ai.js   :', writeWeights(path.join(__dirname, 'ai.js'), weights));
  }
}

module.exports = {
  parseCsv, normalise, featurize, sigmoid, predict, trainLogistic,
  tapMetrics, sweepTests, estimateSweep, sweepMetrics, groupedFolds,
  crossValidate, readCsv, guardWrite, writeWeights, BASELINE
};

if (require.main === module) main(process.argv);
