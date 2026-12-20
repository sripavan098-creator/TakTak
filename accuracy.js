/* TakTak accuracy validation. Measured, not guaranteed.
   The unit of independent evidence is a physical cylinder, not a tap take.
   Repeated tests on one cylinder stay in one cluster, so they cannot inflate n. */
(function (root) {
  'use strict';

  var DEFAULTS = {
    tolPp: 10,          // target: mean absolute error <= 10 percentage points
    minCylinders: 12,   // independent cylinders required before any claim
    minPerBand: 2,      // cylinders required in low, mid and high fill bands
    minTaps: 6,
    bootstrap: 2000,
    seed: 0x6d2b79f5,
    requireCi: true
  };

  var BANDS = [
    { key: 'low', label: 'under 25%', test: function (t) { return t < 25; } },
    { key: 'mid', label: '25-75%', test: function (t) { return t >= 25 && t <= 75; } },
    { key: 'high', label: 'over 75%', test: function (t) { return t > 75; } }
  ];

  function num(v) {
    var n = typeof v === 'number' ? v : parseFloat(v);
    return Number.isFinite(n) ? n : null;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function mean(a) {
    return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : null;
  }
  function median(a) {
    if (!a.length) return null;
    var b = a.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(b.length / 2);
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function quantile(sorted, p) {
    if (!sorted.length) return null;
    var pos = (sorted.length - 1) * p, lo = Math.floor(pos), hi = Math.ceil(pos);
    return lo === hi ? sorted[lo] : sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }
  function fmt(v, d) {
    if (v == null || !Number.isFinite(v)) return '--';
    var m = Math.pow(10, d == null ? 1 : d);
    return String(Math.round(v * m) / m);
  }

  /** Ground truth from a kitchen scale: (gross - tare) / nominal fill. */
  function truthPct(gross, tare, cap) {
    var g = num(gross), t = num(tare), c = num(cap);
    if (g == null || t == null || c == null || c <= 0 || g <= 0 || t <= 0 || g < t) return null;
    return clamp(((g - t) / c) * 100, 0, 100);
  }

  /** Accept rows from the app's lab log or the exported CSV, including weight-only records. */
  function normalize(rows) {
    var out = [];
    (rows || []).forEach(function (r) {
      if (!r || r.sim) return;
      var est = num(r.est), truth = num(r.truth);
      if (truth == null) truth = truthPct(r.gross, r.tare, r.cap);
      if (truth == null) return;
      var cyl = typeof r.cyl === 'string' ? r.cyl.trim().replace(/\s+/g, ' ') : '';
      out.push({
        est: est == null ? null : clamp(est, 0, 100),
        truth: clamp(truth, 0, 100),
        taps: num(r.taps),
        lo: num(r.lo),
        hi: num(r.hi),
        cyl: cyl || null,
        time: r.time || null,
        manual: !!(r.manual || r.src === 'manual'),
        src: est == null ? 'weight' : (r.src || (r.manual ? 'manual' : 'app'))
      });
    });
    return out;
  }

  /** Wilson score interval, used only for the descriptive proportion. */
  function wilson(k, n) {
    if (!n) return null;
    var z = 1.959963984540054, p = k / n, z2 = z * z;
    var den = 1 + z2 / n;
    var centre = p + z2 / (2 * n);
    var half = z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n);
    return [clamp((centre - half) / den, 0, 1), clamp((centre + half) / den, 0, 1)];
  }

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  function stats(tests) {
    var n = tests.length;
    if (!n) return null;
    var abs = tests.map(function (r) { return Math.abs(r.est - r.truth); });
    var signed = tests.map(function (r) { return r.est - r.truth; });
    var mae = mean(abs), bias = mean(signed);
    var rmse = Math.sqrt(mean(signed.map(function (v) { return v * v; })));
    var sortedAbs = abs.slice().sort(function (a, b) { return a - b; });
    var my = mean(tests.map(function (r) { return r.truth; }));
    var ssRes = 0, ssTot = 0;
    tests.forEach(function (r) {
      ssRes += (r.est - r.truth) * (r.est - r.truth);
      ssTot += (r.truth - my) * (r.truth - my);
    });
    var within = function (tol) {
      return abs.filter(function (e) { return e <= tol + 1e-9; }).length;
    };
    return {
      n: n,
      mae: mae,
      rmse: rmse,
      bias: bias,
      medianAE: quantile(sortedAbs, 0.5),
      p90AE: quantile(sortedAbs, 0.9),
      maxAE: sortedAbs[sortedAbs.length - 1],
      within5: within(5),
      within10: within(10),
      within15: within(15),
      within10Ci: wilson(within(10), n),
      r2: ssTot > 0 ? 1 - ssRes / ssTot : null
    };
  }

  function clusterBootstrap(clusters, trials, seed) {
    if (clusters.length < 4) return null;
    var rand = rng(seed), maes = [], biases = [], props = [];
    for (var b = 0; b < trials; b++) {
      var pooled = [];
      for (var i = 0; i < clusters.length; i++) {
        var c = clusters[(rand() * clusters.length) | 0];
        for (var j = 0; j < c.tests.length; j++) pooled.push(c.tests[j]);
      }
      var s = stats(pooled);
      maes.push(s.mae);
      biases.push(s.bias);
      props.push(s.within10 / s.n);
    }
    maes.sort(function (a, b) { return a - b; });
    biases.sort(function (a, b) { return a - b; });
    props.sort(function (a, b) { return a - b; });
    return {
      mae: [quantile(maes, 0.025), quantile(maes, 0.975)],
      bias: [quantile(biases, 0.025), quantile(biases, 0.975)],
      within10: [quantile(props, 0.025), quantile(props, 0.975)]
    };
  }

  function clustersOf(rows) {
    var map = new Map();
    rows.forEach(function (r) {
      if (!r.cyl) return;
      var key = r.cyl.toLowerCase();
      if (!map.has(key)) map.set(key, { id: r.cyl, tests: [] });
      map.get(key).tests.push(r);
    });
    return Array.from(map.values()).map(function (c) {
      var truths = c.tests.map(function (r) { return r.truth; });
      return {
        id: c.id,
        tests: c.tests,
        n: c.tests.length,
        truthMin: Math.min.apply(null, truths),
        truthMax: Math.max.apply(null, truths),
        bias: mean(c.tests.map(function (r) { return r.est - r.truth; })),
        mae: mean(c.tests.map(function (r) { return Math.abs(r.est - r.truth); }))
      };
    });
  }

  function bandsOf(clusters) {
    var out = {};
    BANDS.forEach(function (b) {
      out[b.key] = { key: b.key, label: b.label, tests: 0, cylinders: 0, within10: 0 };
    });
    clusters.forEach(function (c) {
      var seen = {};
      c.tests.forEach(function (r) {
        BANDS.forEach(function (b) {
          if (!b.test(r.truth)) return;
          out[b.key].tests++;
          if (Math.abs(r.est - r.truth) <= 10 + 1e-9) out[b.key].within10++;
          seen[b.key] = true;
        });
      });
      BANDS.forEach(function (b) { if (seen[b.key]) out[b.key].cylinders++; });
    });
    return out;
  }

  function rangeCoverage(rows) {
    var usable = rows.filter(function (r) { return r.lo != null && r.hi != null; });
    var hits = usable.filter(function (r) {
      return r.truth >= r.lo - 0.5 && r.truth <= r.hi + 0.5;
    }).length;
    return { n: usable.length, hits: hits };
  }

  /**
   * Summarise the lab log. opts overrides DEFAULTS.
   * claim: 'insufficient' | 'met' | 'missed'.
   */
  function assess(rows, opts) {
    var o = {};
    Object.keys(DEFAULTS).forEach(function (k) { o[k] = DEFAULTS[k]; });
    Object.keys(opts || {}).forEach(function (k) { o[k] = opts[k]; });
    var relaxed = o.mode === 'relaxed' || o.relaxed === true;
    if (relaxed) { o.minCylinders = 1; o.minPerBand = 0; o.requireCi = false; }

    var all = normalize(rows);
    var truthOnly = all.filter(function (r) { return r.est == null; });
    var withEst = all.filter(function (r) { return r.est != null; });
    var usable = withEst.filter(function (r) { return r.taps == null || r.taps >= o.minTaps; });
    var clusters = clustersOf(usable);
    var labelled = usable.filter(function (r) { return !!r.cyl; });
    var unlabelled = usable.filter(function (r) { return !r.cyl; });
    var manual = labelled.filter(function (r) { return r.manual; });
    var m = stats(labelled);
    var ci = clusterBootstrap(clusters, o.bootstrap, o.seed);
    var bands = bandsOf(clusters);
    var range = rangeCoverage(labelled);
    var enoughBands = BANDS.every(function (b) { return bands[b.key].cylinders >= o.minPerBand; });
    var enough = clusters.length >= o.minCylinders && enoughBands;
    var ciHigh = ci ? ci.mae[1] : null;
    var claim;
    if (!enough) claim = 'insufficient';
    else if (o.requireCi) claim = (ciHigh != null && ciHigh <= o.tolPp) ? 'met' : 'missed';
    else claim = (m && m.mae != null && m.mae <= o.tolPp) ? 'met' : 'missed';

    var tapRows = labelled.length ? labelled : usable;
    var medianTaps = median(tapRows.map(function (r) { return r.taps; }).filter(function (v) { return v != null; }));
    var resolution = 100 / (2 * Math.max(1, medianTaps || 10));
    var reason = [];
    if (clusters.length < o.minCylinders) {
      reason.push(clusters.length + ' of ' + o.minCylinders + ' independent cylinders');
    }
    if (!enoughBands) {
      BANDS.forEach(function (b) {
        if (bands[b.key].cylinders < o.minPerBand) {
          reason.push(bands[b.key].cylinders + ' in the ' + b.label + ' band, need ' + o.minPerBand);
        }
      });
    }
    if (unlabelled.length) reason.push(unlabelled.length + ' unlabelled test(s) excluded');
    if (truthOnly.length) reason.push(truthOnly.length + ' weight-only record(s) have no prediction');

    var warnings = [];
    if (manual.length) {
      warnings.push(manual.length + ' of ' + labelled.length + ' accuracy tests were entered manually; check them against the original field notes.');
    }
    if (range.n && range.hits / range.n < 0.8) {
      warnings.push('The stated ± range around a reading contained the weighed truth in only ' + range.hits + ' of ' + range.n + ' tests. Treat it as a resolution hint, not a confidence interval.');
    }
    if (resolution > o.tolPp / 2) {
      warnings.push('Tap resolution is about ±' + fmt(resolution) + ' pp at ' + fmt(medianTaps, 0) + ' taps; that leaves little headroom under a ±' + o.tolPp + ' pp target.');
    }

    var headline, detail;
    if (claim === 'insufficient') {
      headline = 'Accuracy not established';
      detail = reason.length ? reason.join('; ') + '.' : 'Log weighed tests with a cylinder ID to start measuring accuracy.';
    } else {
      var maeText = fmt(m.mae) + ' pp' + (ci ? ' (95% CI ' + fmt(ci.mae[0]) + '-' + fmt(ci.mae[1]) + ')' : '');
      var testsWord = m.n === 1 ? 'test' : 'tests';
      var cylWord = clusters.length === 1 ? 'cylinder' : 'cylinders';
      headline = (relaxed ? 'Provisional: ' : '') + (claim === 'met' ? 'Within' : 'Outside') + ' ±' + o.tolPp + ' pp';
      detail = 'MAE ' + maeText + ' over ' + m.n + ' ' + testsWord + ' on ' + clusters.length + ' ' + cylWord + '. ' +
        m.within10 + '/' + m.n + ' within ±' + o.tolPp + ' pp; 90th percentile error ±' + fmt(m.p90AE) + ' pp. ' +
        'Coverage: ' + bands.low.cylinders + ' low, ' + bands.mid.cylinders + ' mid, ' + bands.high.cylinders + ' high.' +
        (range.n ? ' Stated range contained the truth in ' + range.hits + '/' + range.n + ' tests.' : '') +
        (unlabelled.length ? ' ' + unlabelled.length + ' unlabelled test(s) excluded.' : '') +
        (truthOnly.length ? ' ' + truthOnly.length + ' weight-only record(s) not used.' : '');
    }

    return {
      claim: claim,
      guarantee: false,
      provisional: relaxed,
      target: { tolPp: o.tolPp, minCylinders: o.minCylinders, minPerBand: o.minPerBand },
      nTests: usable.length,
      nLabelledTests: labelled.length,
      nUnlabelledTests: unlabelled.length,
      nTruthOnlyTests: truthOnly.length,
      nManualTests: manual.length,
      nCylinders: clusters.length,
      metrics: m,
      ci: ci,
      bands: bands,
      resolutionPp: resolution,
      rangeCoverage: range,
      clusters: clusters.map(function (c) {
        return { id: c.id, n: c.n, mae: c.mae, bias: c.bias, truthMin: c.truthMin, truthMax: c.truthMax };
      }),
      reasons: reason,
      warnings: warnings,
      headline: headline,
      detail: detail,
      statement: claim === 'met'
        ? (relaxed
          ? 'Provisional result on a small sample. It is not a guarantee; confirm with more independent cylinders before the final.'
          : 'Measured accuracy supports the ±' + o.tolPp + ' pp target on this dataset. It is not a guarantee for other cylinders, phones or rooms.')
        : claim === 'missed'
          ? (relaxed
            ? 'Provisional result: the measured error is outside the ±' + o.tolPp + ' pp target.'
            : 'The measured error is outside the ±' + o.tolPp + ' pp target. Do not claim that accuracy.')
          : 'Not enough independent, weighed cylinders to claim an accuracy figure. Keep logging.'
    };
  }

  var api = { assess: assess, truthPct: truthPct, normalize: normalize, BANDS: BANDS, DEFAULTS: DEFAULTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TakTakAccuracy = api;
})(typeof self !== 'undefined' ? self : this);
