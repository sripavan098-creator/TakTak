/* TakTak usage forecast. Pure functions, no DOM.
 *
 * The first reading cannot measure a rate. Day one uses a labelled household
 * prior (0.30 kg/day, sd 0.12) and says so. Later readings are fitted and
 * blended with that prior; the basis and confidence are always returned so the
 * UI never presents a prior as a measurement.
 */
(function (root) {
  'use strict';

  var PRIOR_KG = 0.30, PRIOR_SD = 0.12, FLOOR_PCT = 10, DAY = 864e5, HOUR = 36e5;
  var PRIOR_VAR = PRIOR_SD * PRIOR_SD;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function estimateUsage(hist, capacityKg) {
    var cap = Number(capacityKg);
    if (!Number.isFinite(cap) || cap <= 0) cap = 14.2;
    var rows = (hist || []).filter(function (r) {
      return r && Number.isFinite(r.t) && Number.isFinite(r.pct);
    }).map(function (r) { return { t: r.t, pct: r.pct }; }).sort(function (a, b) { return a.t - b.t; });
    if (!rows.length) return null;

    var cut = 0;
    for (var i = 1; i < rows.length; i++) if (rows[i].pct - rows[i - 1].pct > 25) cut = i;
    var r = rows.slice(cut);
    if (!r.length) r = rows.slice(-1);

    var last = r[r.length - 1], n = r.length;
    var spanH = (last.t - r[0].t) / HOUR;
    var kgPerDay, pctPerDay, daysLeft, emptyAt, refillBy, conf, basis, note = null, residualSdPct = null;

    if (n < 2 || spanH < 12) {
      kgPerDay = PRIOR_KG;
      pctPerDay = kgPerDay / cap * 100;
      basis = 'prior';
      conf = 'low';
      daysLeft = (last.pct / 100 * cap) / kgPerDay;
    } else {
      var t0 = r[0].t;
      var xs = r.map(function (v) { return (v.t - t0) / DAY; });
      var ys = r.map(function (v) { return v.pct; });
      var mx = xs.reduce(function (a, b) { return a + b; }, 0) / n;
      var my = ys.reduce(function (a, b) { return a + b; }, 0) / n;
      var num = 0, den = 0;
      for (i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
      var slope = den ? num / den : 0;
      var observedPctPerDay = -slope;
      var observedKg = observedPctPerDay / 100 * cap;

      if (observedPctPerDay < 0.05) {
        kgPerDay = Math.max(0, observedKg);
        pctPerDay = Math.max(0, observedPctPerDay);
        daysLeft = null;
        basis = 'observed';
        conf = n >= 3 && spanH >= 72 ? 'high' : 'medium';
        note = 'Usage too low to estimate yet.';
      } else {
        var s2 = 0;
        for (i = 0; i < n; i++) {
          var yhat = my + slope * (xs[i] - mx);
          s2 += (ys[i] - yhat) * (ys[i] - yhat);
        }
        s2 = n > 2 ? s2 / (n - 2) : 0;
        residualSdPct = Math.sqrt(s2);
        var vsPct2 = den ? s2 / den : 0;
        var vsKg2 = Math.pow(vsPct2 / 100 * cap, 2);
        var vs = Math.max(vsKg2, 1e-4);
        kgPerDay = (PRIOR_KG / PRIOR_VAR + observedKg / vs) / (1 / PRIOR_VAR + 1 / vs);
        pctPerDay = kgPerDay / cap * 100;
        daysLeft = (last.pct / 100 * cap) / kgPerDay;
        basis = n >= 3 && spanH >= 72 ? 'observed' : 'mixed';
        conf = n >= 3 && spanH >= 72 && residualSdPct < 8
          ? 'high'
          : n >= 2 && spanH >= 24 ? 'medium' : 'low';
      }
    }

    if (daysLeft != null) {
      daysLeft = clamp(daysLeft, 0, 365);
      emptyAt = last.t + daysLeft * DAY;
      refillBy = last.t + Math.max(0, (last.pct - FLOOR_PCT) / Math.max(pctPerDay, 1e-6)) * DAY;
    } else {
      emptyAt = null;
      refillBy = null;
    }

    return {
      kgPerDay: kgPerDay, pctPerDay: pctPerDay,
      daysLeft: daysLeft, emptyAt: emptyAt, refillBy: refillBy,
      conf: conf, basis: basis, note: note,
      n: n, spanH: spanH, lastPct: last.pct, lastT: last.t,
      residualSdPct: residualSdPct, capacityKg: cap
    };
  }

  var api = { estimateUsage: estimateUsage, PRIOR_KG: PRIOR_KG, PRIOR_SD: PRIOR_SD, FLOOR_PCT: FLOOR_PCT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TakTakUsage = api;
})(typeof self !== 'undefined' ? self : this);
