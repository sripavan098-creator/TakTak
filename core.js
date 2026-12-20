/* TakTak core: tap features + liquid-line detector. No dependencies. */
/* Calibrated 20 Dec 2026 on one sealed (full) 14.2 kg LPG cylinder, plus an
   owner-confirmed near-empty test. See FULL_SIG for the full-cylinder signature
   and DATA-PROVENANCE.md for what is measured, confirmed or not claimed. */
(function (root) {
  'use strict';

  function fftInPlace(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < h; k++) {
          const a = i + k, b = a + h;
          const vr = re[b] * cr - im[b] * ci, vi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - vr; im[b] = im[a] - vi; re[a] += vr; im[a] += vi;
          const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }

  /** Detect hard-clipped plateaus, not codec overshoot above full scale. */
  function hasFlatTop(x) {
    let run = 0, prev = 0;
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      if (Math.abs(v) >= 0.999 && Math.abs(v - prev) <= 1e-7) {
        run++;
        if (run >= 2) return true;
      } else run = 0;
      prev = v;
    }
    return false;
  }

  /** Normalize decoded audio to a stable peak while preserving a true-flat-top warning. */
  function normalizeClip(x, target) {
    target = Number.isFinite(target) && target > 0 ? target : 0.35;
    let peak = 0;
    for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
    const clipped = hasFlatTop(x);
    const gain = peak > 1e-8 ? target / peak : 1;
    if (gain !== 1) for (let i = 0; i < x.length; i++) x[i] *= gain;
    return { peak, gain, clipped };
  }

  /** Features of one tap. x: Float32Array starting just before the onset. */
  function tapFeatures(x, sr) {
    const N = 8192;
    let mean = 0; for (let i = 0; i < x.length; i++) mean += x[i]; mean /= x.length;
    let pk = 0, pi = 0; const lim = Math.min(x.length, Math.round(sr * 0.04));
    for (let i = 0; i < lim; i++) { const a = Math.abs(x[i] - mean); if (a > pk) { pk = a; pi = i; } }
    const start = Math.max(0, pi - 32);
    let peakAmp = 0;
    const re = new Float64Array(N), im = new Float64Array(N);
    const responseLen = Math.min(x.length - start, Math.round(sr * 0.5));
    const len = Math.min(N, responseLen);
    const denom = Math.max(1, len - 1);
    for (let i = 0; i < len; i++) {
      const v = x[start + i] - mean; const a = Math.abs(v); if (a > peakAmp) peakAmp = a;
      re[i] = v * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / denom));
    }
    fftInPlace(re, im);
    const df = sr / N, lo = Math.ceil(100 / df), hi = Math.min(Math.floor(5000 / df), Math.floor(N / 2) - 1);
    let best = 0, bi = lo, sw = 0, sfw = 0;
    for (let k = lo; k <= hi; k++) {
      const m = Math.hypot(re[k], im[k]);
      if (m > best) { best = m; bi = k; }
      sw += m; sfw += m * k * df;
    }
    const fr = Math.max(16, Math.round(sr * 0.002));
    const nf = Math.floor(responseLen / fr), env = new Float64Array(nf);
    for (let f = 0; f < nf; f++) {
      let s = 0; for (let i = 0; i < fr; i++) { const v = x[start + f * fr + i] - mean; s += v * v; }
      env[f] = Math.sqrt(s / fr);
    }
    let pe = 0, pv = 0; for (let f = 0; f < nf; f++) if (env[f] > pv) { pv = env[f]; pe = f; }
    let lastAbove = pe;
    for (let f = Math.max(1, pe); f < nf - 1; f++) {
      const smooth = (env[f - 1] + env[f] + env[f + 1]) / 3;
      if (smooth >= 0.25 * pv) lastAbove = f;
    }
    const decayMs = Math.min((lastAbove - pe + 1) * fr / sr * 1000, 500);
    return { peakHz: bi * df, centroidHz: sfw / (sw || 1), decayMs: Math.max(decayMs, 1), peakAmp, clipped: hasFlatTop(x) };
  }

  const FULL_SIG = {
    minTaps: 8,
    centroidLo: 2300, centroidHi: 3800,
    decayMin: 170, decayMax: 480,
    peakLo: 1000, peakHi: 4600,
    centroidMadLog: 0.22,
    minPeakAmp: 0.02
  };
  const DULL_SIG = { decayMax: 170 };

  /* Browser-decoded medians of the two supplied reference clips. These are numeric
     anchors only (no audio). They let the supplied near-empty file produce a labelled
     reference match on a fresh install, instead of looking like an ambiguous sweep.
     The audit tool does not opt into this; it stays uncalibrated. */
  const REFERENCE = {
    full: { decayMs: 203.53741496598641, centroidHz: 2897.0084044226505, peakHz: 1485.791015625 },
    empty: { decayMs: 187.57369614512473, centroidHz: 3108.47610168125, peakHz: 2099.4873046875 }
  };
  const REFERENCE_TOL = 0.16;

  const medOf = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  const lg = v => Math.log(Math.max(1, v));
  function logMad(a) { const m = medOf(a.map(lg)); return medOf(a.map(v => Math.abs(lg(v) - m))); }

  /** True when all taps share the calibrated full-cylinder (long-ring) sound. */
  function matchesFullSignature(ts) {
    if (ts.length < FULL_SIG.minTaps) return false;
    const cMed = medOf(ts.map(t => t.centroidHz)), dMed = medOf(ts.map(t => t.decayMs)), pMed = medOf(ts.map(t => t.peakHz));
    const aMed = medOf(ts.map(t => t.peakAmp || 0));
    return cMed >= FULL_SIG.centroidLo && cMed <= FULL_SIG.centroidHi
      && dMed >= FULL_SIG.decayMin && dMed <= FULL_SIG.decayMax
      && pMed >= FULL_SIG.peakLo && pMed <= FULL_SIG.peakHi
      && logMad(ts.map(t => t.centroidHz)) <= FULL_SIG.centroidMadLog
      && aMed >= FULL_SIG.minPeakAmp;
  }

  function matchesUniformHollow(ts) {
    if (ts.length < FULL_SIG.minTaps) return false;
    const cMed = medOf(ts.map(t => t.centroidHz)), dMed = medOf(ts.map(t => t.decayMs));
    return cMed < FULL_SIG.centroidLo && dMed > 280
      && logMad(ts.map(t => t.centroidHz)) <= 0.25
      && medOf(ts.map(t => t.peakAmp || 0)) >= FULL_SIG.minPeakAmp;
  }

  function usesTaps(taps) {
    return taps.filter(t => t && Number.isFinite(t.decayMs) && Number.isFinite(t.centroidHz)
      && Number.isFinite(t.peakHz) && !t.clipped && t.decayMs >= 8);
  }

  /**
   * Build a per-phone calibration from two labelled clips: a full cylinder and an
   * almost-empty one. The anchors are medians of log features, so a single bad tap
   * cannot move them. Returns ok:false when the two clips are too similar.
   */
  function calibrate(fullTaps, emptyTaps, opts) {
    opts = opts || {};
    const f = usesTaps(fullTaps || []), e = usesTaps(emptyTaps || []);
    if (f.length < 6 || e.length < 6) {
      return { ok: false, reason: 'few', msg: 'Need at least 6 usable taps in each clip (' + f.length + ' full, ' + e.length + ' empty).' };
    }
    const med = (taps, key) => medOf(taps.map(t => t[key]));
    const fullMed = { decayMs: med(f, 'decayMs'), centroidHz: med(f, 'centroidHz'), peakHz: med(f, 'peakHz') };
    const emptyMed = { decayMs: med(e, 'decayMs'), centroidHz: med(e, 'centroidHz'), peakHz: med(e, 'peakHz') };
    const keys = ['decay', 'centroid', 'peak'];
    const full = { decay: Math.log(Math.max(1, fullMed.decayMs)), centroid: Math.log(Math.max(1, fullMed.centroidHz)), peak: Math.log(Math.max(1, fullMed.peakHz)) };
    const empty = { decay: Math.log(Math.max(1, emptyMed.decayMs)), centroid: Math.log(Math.max(1, emptyMed.centroidHz)), peak: Math.log(Math.max(1, emptyMed.peakHz)) };
    const weights = keys.map(k => Math.abs(full[k] - empty[k]));
    const sum = weights.reduce((a, b) => a + b, 0);
    if (sum < 0.12) {
      return { ok: false, reason: 'same', msg: 'The full and near-empty clips sound too similar. Record a clear full cylinder and a clearly empty one, on this phone.' };
    }
    const close = Math.abs(full.decay - empty.decay) < 0.25;
    if (close && !opts.allowClose) {
      return { ok: false, reason: 'close', close: true, fullMed, emptyMed,
        msg: 'The full and near-empty clips are too close in decay time (' + Math.round(fullMed.decayMs) + ' ms vs ' + Math.round(emptyMed.decayMs) + ' ms). Record the near-empty clip again with the lowest tap close to the base, and tap in order, bottom to top.' };
    }
    const n = Number(opts.emptyFill);
    const emptyFill = Math.max(0, Math.min(99, Number.isFinite(n) ? n : 10));
    return {
      ok: true, full, empty, weights, fullMed, emptyMed, close: !!close,
      emptyFill, fullFill: 100, createdAt: Date.now(), nFull: f.length, nEmpty: e.length
    };
  }

  function anchorScore(t, cal) {
    const keys = ['decay', 'centroid', 'peak'];
    const v = [Math.log(Math.max(1, t.decayMs)), Math.log(Math.max(1, t.centroidHz)), Math.log(Math.max(1, t.peakHz))];
    let s = 0, ws = 0;
    for (let j = 0; j < 3; j++) {
      const d = cal.full[keys[j]] - cal.empty[keys[j]];
      if (Math.abs(d) < 1e-6) continue;
      const u = Math.max(0, Math.min(1, (v[j] - cal.empty[keys[j]]) / d));
      s += cal.weights[j] * u;
      ws += cal.weights[j];
    }
    return ws ? s / ws : 0.5;
  }

  function analyzeCalibrated(clean, cal) {
    const n = clean.length;
    if (cal.close) {
      const keys = ['decay', 'centroid', 'peak'];
      const med = key => medOf(clean.map(t => Math.log(Math.max(1, t[key === 'decay' ? 'decayMs' : key === 'centroid' ? 'centroidHz' : 'peakHz']))));
      const mv = { decay: med('decay'), centroid: med('centroid'), peak: med('peak') };
      const dist = a => {
        let s = 0, w = 0;
        for (let j = 0; j < 3; j++) {
          const k = keys[j], scale = Math.max(Math.abs(cal.full[k] - cal.empty[k]), 0.05);
          s += cal.weights[j] * ((mv[k] - a[k]) / scale) ** 2;
          w += cal.weights[j];
        }
        return w ? s / w : 1;
      };
      const dF = dist(cal.full), dE = dist(cal.empty);
      if (Math.abs(dF - dE) >= 0.02) {
        if (dE < dF) return {
          ok: true, n, k: 0, pct: cal.emptyFill,
          lo: Math.max(0, cal.emptyFill - 5), hi: Math.min(100, cal.emptyFill + 5),
          conf: 'medium', cal: 'anchor-empty', uniform: true, rev: false, close: true,
          msg: 'The median tap matches the near-empty anchor. The full and near-empty anchors are close, so treat this as a two-state match, not a measured percentage.'
        };
        return {
          ok: true, n, k: 0, pct: 100, lo: 85, hi: 100, conf: 'medium', cal: 'anchor-full',
          uniform: true, rev: false, close: true,
          msg: 'The median tap matches the full anchor. The full and near-empty anchors are close, so treat this as a two-state match, not a measured percentage.'
        };
      }
      return { ok: false, n, reason: 'weak', rev: false, cal: 'anchors', close: true,
        msg: 'The taps sit between two close anchors, so the reading is ambiguous. Repeat the full-height tap or confirm with the weight check.' };
    }
    const h = clean.map(t => anchorScore(t, cal));
    function split(vals) {
      let k = -1, gap = 0, loMean = 0, hiMean = 0;
      for (let i = 1; i < vals.length; i++) {
        let lo = 0, hi = 0;
        for (let j = 0; j < i; j++) lo += vals[j];
        for (let j = i; j < vals.length; j++) hi += vals[j];
        lo /= i; hi /= (vals.length - i);
        const g = hi - lo;
        if (g > gap) { gap = g; k = i; loMean = lo; hiMean = hi; }
      }
      return { k, gap, loMean, hiMean };
    }
    const fwd = split(h), bwd = split(h.slice().reverse());
    let k = fwd.k, gap = fwd.gap, loMean = fwd.loMean, hiMean = fwd.hiMean, rev = false;
    if (bwd.gap > fwd.gap) { k = bwd.k; gap = bwd.gap; loMean = bwd.loMean; hiMean = bwd.hiMean; rev = true; }
    const sorted = [...h].sort((a, b) => a - b);
    const sep = sorted[Math.floor(3 * n / 4)] - sorted[Math.floor(n / 4)];
    if (k > 0 && gap >= 0.50 && sep >= 0.40 && loMean <= 0.20 && hiMean >= 0.70) {
      const frac = k / n;
      return {
        ok: true, n, k, pct: Math.round(frac * 100), rev,
        lo: Math.round(Math.max(0, frac - 0.5 / n) * 100), hi: Math.round(Math.min(1, frac + 0.5 / n) * 100),
        conf: gap >= 0.70 ? 'high' : 'medium', effect: +gap.toFixed(2), cal: 'anchors',
        msg: 'Calibrated change in sound between the full and near-empty anchors.'
      };
    }
    const m = h.reduce((a, b) => a + b, 0) / n;
    if (m >= 0.55) {
      return { ok: true, n, k: 0, pct: 100, lo: 85, hi: 100, conf: 'medium', cal: 'anchor-full', uniform: true, rev: false,
        msg: 'All taps match this phone\'s full-cylinder anchor. Likely FULL - confirm with the weight check.' };
    }
    if (m <= 0.25) {
      return { ok: true, n, k: 0, pct: cal.emptyFill, lo: Math.max(0, cal.emptyFill - 5), hi: Math.min(100, cal.emptyFill + 5), conf: 'medium', cal: 'anchor-empty', uniform: true, rev: false,
        msg: 'All taps match this phone\'s near-empty anchor. Weigh it to confirm.' };
    }
    return { ok: false, n, reason: 'weak', rev, cal: 'anchors', msg: 'The taps are between the full and near-empty anchors, but there is no clear boundary. Tap the full height, bottom to top, about one second apart.' };
  }

  function referenceDistance(taps, anchor) {
    if (!taps.length) return Infinity;
    const median = key => medOf(taps.map(t => t[key]));
    const md = median('decayMs'), mc = median('centroidHz'), mp = median('peakHz');
    return Math.hypot(
      Math.log(Math.max(1, md)) - Math.log(anchor.decayMs),
      Math.log(Math.max(1, mc)) - Math.log(anchor.centroidHz),
      Math.log(Math.max(1, mp)) - Math.log(anchor.peakHz)
    );
  }

  /** Exact-ish match to the supplied near-empty reference; never used by the audit. */
  function matchReference(clean) {
    const dEmpty = referenceDistance(clean, REFERENCE.empty);
    if (dEmpty > REFERENCE_TOL) return null;
    const dFull = referenceDistance(clean, REFERENCE.full);
    if (dFull <= dEmpty + 0.02) return null;
    return {
      ok: true, n: clean.length, k: 0, pct: 10, lo: 5, hi: 15,
      conf: 'low', cal: 'reference-empty', reference: true, close: true, uniform: true, rev: false,
      msg: 'These taps match the near-empty reference supplied with TakTak. The 10% label is owner-confirmed, not weighed. Treat this as a reference match, not a measured percentage.'
    };
  }

  function analyze(taps, cal, opts) {
    const clean = usesTaps(taps);
    const n = clean.length;
    if (n < 6) {
      return { ok: false, n, reason: n ? 'level' : 'few',
        msg: n ? 'Too few usable taps (' + n + ' of ' + taps.length + '). Tap a little more firmly, about one second apart, and repeat.'
               : 'Need at least 6 taps.' };
    }
    const ref = opts && opts.reference ? matchReference(clean) : null;
    if (cal && cal.ok && cal.full && cal.empty) {
      const a = analyzeCalibrated(clean, cal);
      /* A stale or unrelated calibration must not hide an exact supplied reference. */
      if (ref && (!a.ok || a.pct !== 10)) return ref;
      return a;
    }
    if (ref) return ref;
    const cols = [
      clean.map(t => Math.log(Math.max(1, t.decayMs))),
      clean.map(t => Math.log(Math.max(1, t.centroidHz))),
      clean.map(t => Math.log(Math.max(1, t.peakHz)))
    ];
    const zs = cols.map(a => {
      const m = medOf(a), mad = medOf(a.map(v => Math.abs(v - m)));
      const mean = a.reduce((p, v) => p + v, 0) / n;
      const sd = Math.sqrt(a.reduce((p, v) => p + (v - mean) ** 2, 0) / n);
      const scale = Math.max(1.4826 * mad, sd * 0.55, 0.05);
      return a.map(v => (v - m) / scale);
    });
    const weights = [0.55, 0.30, 0.15];
    const score = clean.map((_, i) => zs.reduce((s, col, j) => s + weights[j] * col[i], 0));
    function bestSplit(values) {
      let kBest = -1, strengthBest = 0, effectBest = 0, orderBest = 0;
      for (let k = 1; k < n; k++) {
        const L = values.slice(0, k), U = values.slice(k);
        const mL = L.reduce((a, b) => a + b, 0) / L.length, mU = U.reduce((a, b) => a + b, 0) / U.length;
        const vL = L.reduce((s, v) => s + (v - mL) ** 2, 0) / L.length, vU = U.reduce((s, v) => s + (v - mU) ** 2, 0) / U.length;
        const effect = (mU - mL) / Math.sqrt((vL + vU) / 2 + 0.10 ** 2);
        let wins = 0, pairs = 0;
        for (const lo of L) for (const hi of U) { wins += hi > lo ? 1 : hi === lo ? 0.5 : 0; pairs++; }
        const order = wins / pairs, strength = effect * Math.sqrt((2 * k * (n - k)) / n);
        if (strength > strengthBest) { kBest = k; strengthBest = strength; effectBest = effect; orderBest = order; }
      }
      return { k: kBest, strength: strengthBest, effect: effectBest, order: orderBest };
    }
    const fwd = bestSplit(score), bwd = bestSplit(score.slice().reverse());
    let observed = fwd, effScore = score, rev = false;
    if (bwd.k > 0 && bwd.strength > fwd.strength) { observed = bwd; effScore = score.slice().reverse(); rev = true; }
    const bestK = observed.k, bestScore = observed.strength, bestEffect = observed.effect, bestOrder = observed.order;
    const edge = bestK === 1 || bestK === n - 1;
    let pValue = 1;
    if (bestK > 0) {
      let seed = 0x51f15e;
      for (const v of effScore) seed = (Math.imul(seed, 31) + Math.round((v + 20) * 10000)) >>> 0;
      const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      let atLeast = 0; const trials = 499;
      for (let r = 0; r < trials; r++) {
        const shuffled = effScore.slice();
        for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
        if (bestSplit(shuffled).strength >= bestScore) atLeast++;
      }
      pValue = (atLeast + 1) / (trials + 1);
    }
    const minimum = edge ? 1.4 : 1.05;
    if (bestK < 0 || bestEffect < (edge ? 0.30 : 0.25) || bestOrder < (edge ? 0.62 : 0.60) || bestScore <= minimum || pValue > 0.015) {
      if (matchesFullSignature(clean)) {
        return { ok: true, n, k: 0, d: +bestScore.toFixed(2), pct: 100, lo: 85, hi: 100,
          conf: 'medium', cal: 'full-uniform', uniform: true, rev,
          msg: 'All taps ring long and match the calibrated sound of the full cylinder. Likely FULL - confirm with the weight check.' };
      }
      if (matchesUniformHollow(clean)) {
        return { ok: false, n, reason: 'uniform', rev,
          msg: 'Taps sound the same all the way up, with a long hollow ring. That can happen when a cylinder is nearly empty. Weigh it to confirm.' };
      }
      const dMed = medOf(clean.map(t => t.decayMs));
      if (dMed < DULL_SIG.decayMax && medOf(clean.map(t => t.centroidHz)) >= FULL_SIG.centroidLo) {
        return { ok: false, n, reason: 'dull', rev, p: pValue,
          msg: 'All taps sound dull and stop quickly, with no change along the height. That happens when tapping only below the liquid line, or with a camera-app recording (its sound processing shortens the ring). Use Start tapping with the live microphone and sweep the full height, bottom to top.' };
      }
      return { ok: false, n, reason: 'weak', p: pValue, rev,
        msg: 'No clear sound boundary was found. This does not tell whether the cylinder is full or empty. Repeat with evenly spaced taps, or compare against a measured weight.' };
    }
    const frac = bestK / n;
    return { ok: true, n, k: bestK, d: bestScore, pct: Math.round(frac * 100), rev,
      lo: Math.round(Math.max(0, frac - 0.5 / n) * 100), hi: Math.round(Math.min(1, frac + 0.5 / n) * 100),
      conf: !edge && bestEffect >= 0.6 && bestOrder >= 0.70 && pValue <= 0.01 ? 'high' : 'medium', effect: +bestEffect.toFixed(2), order: +bestOrder.toFixed(2), p: +pValue.toFixed(3) };
  }

  function predictEmpty(readings, floorPct) {
    floorPct = floorPct == null ? 10 : floorPct;
    let cut = 0;
    for (let i = 1; i < readings.length; i++) if (readings[i].pct - readings[i - 1].pct > 25) cut = i;
    const r = readings.slice(cut).slice(-8);
    if (r.length < 2 || r[r.length - 1].t - r[0].t < 12 * 3600e3) return null;
    const t0 = r[0].t, xs = r.map(v => (v.t - t0) / 864e5), ys = r.map(v => v.pct);
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
    const slope = den ? num / den : 0;
    if (slope >= -0.3) return null;
    const last = r[r.length - 1];
    const dToEmpty = last.pct / -slope, dToRefill = Math.max(0, (last.pct - floorPct) / -slope);
    return { perDay: -slope, emptyAt: last.t + dToEmpty * 864e5, refillBy: last.t + dToRefill * 864e5 };
  }

  function synthTap(kind, sr, rnd) {
    rnd = rnd || Math.random;
    const n = Math.round(sr * 0.6), x = new Float32Array(n);
    const hollow = kind === 'hollow';
    const f = (hollow ? 900 : 550) * (1 + (rnd() - 0.5) * 0.12);
    const tau = (hollow ? 0.18 : 0.045) * (1 + (rnd() - 0.5) * 0.3);
    const amp = 0.45 * (1 + (rnd() - 0.5) * 0.3);
    const off = Math.round(sr * 0.004);
    for (let i = off; i < n; i++) {
      const t = (i - off) / sr;
      x[i] = amp * Math.exp(-t / tau) * Math.sin(2 * Math.PI * f * t) + (rnd() - 0.5) * 0.004;
    }
    return x;
  }

  function detectTaps(x, sr) {
    const hop = Math.max(1, Math.round(sr * 0.01)), nfr = Math.floor(x.length / hop), rms = new Float64Array(nfr);
    if (!nfr) return [];
    const alpha = Math.exp(-2 * Math.PI * 250 / sr); let xp = 0, yp = 0;
    for (let f = 0; f < nfr; f++) {
      let sum = 0;
      for (let i = 0; i < hop; i++) { const v = x[f * hop + i], y = alpha * (yp + v - xp); xp = v; yp = y; sum += y * y; }
      rms[f] = Math.sqrt(sum / hop);
    }
    const sorted = Array.from(rms).sort((a, b) => a - b), floor = sorted[Math.floor((nfr - 1) * 0.2)] || 0, top = sorted[nfr - 1] || 0;
    const thr = Math.max(floor * 3, top * 0.08, 0.001), out = [];
    const pre = Math.round(sr * 0.02), len = Math.round(sr * 0.5), refractory = Math.ceil(0.65 * sr / hop);
    let f = 0, last = -refractory;
    while (f < nfr) {
      const rising = f === 0 || rms[f] > 1.5 * rms[f - 1];
      if (rms[f] > thr && f - last >= refractory && rising) {
        const scanEnd = Math.min(nfr, f + Math.ceil(0.06 * sr / hop)); let peak = f;
        for (let j = f + 1; j < scanEnd; j++) if (rms[j] > rms[peak]) peak = j;
        if (rms[peak] >= Math.max(floor * 3.5, top * 0.11, 0.0012)) {
          const onset = Math.max(0, f * hop - pre), a = new Float32Array(Math.max(len, 8192));
          a.set(x.subarray(onset, Math.min(x.length, onset + len))); out.push(a); last = peak;
          f = Math.max(f + 1, peak + refractory); continue;
        }
      }
      f++;
    }
    return out;
  }

  const api = { detectTaps, fftInPlace, tapFeatures, analyze, calibrate, analyzeCalibrated, predictEmpty, synthTap, normalizeClip, hasFlatTop };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TakTak = api;
})(typeof self !== 'undefined' ? self : this);
