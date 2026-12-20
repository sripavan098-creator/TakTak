/* TakTak core: tap features + liquid-line detector. No dependencies. */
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

  /** Features of one tap. x: Float32Array starting just before the onset. */
  function tapFeatures(x, sr) {
    const N = 8192;
    let mean = 0; for (let i = 0; i < x.length; i++) mean += x[i]; mean /= x.length;
    // align window to the strongest sample in the first 40 ms
    let pk = 0, pi = 0; const lim = Math.min(x.length, Math.round(sr * 0.04));
    for (let i = 0; i < lim; i++) { const a = Math.abs(x[i] - mean); if (a > pk) { pk = a; pi = i; } }
    const start = Math.max(0, pi - 32);
    let peakAmp = 0;
    const re = new Float64Array(N), im = new Float64Array(N);
    const len = Math.min(N, x.length - start);
    for (let i = 0; i < len; i++) {
      const v = x[start + i] - mean; const a = Math.abs(v); if (a > peakAmp) peakAmp = a;
      re[i] = v * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (len - 1)));
    }
    fftInPlace(re, im);
    const df = sr / N, lo = Math.ceil(300 / df), hi = Math.floor(5000 / df);
    let best = 0, bi = lo, sw = 0, sfw = 0;
    for (let k = lo; k <= hi; k++) {
      const m = Math.hypot(re[k], im[k]);
      if (m > best) { best = m; bi = k; }
      sw += m; sfw += m * k * df;
    }
    // envelope decay: time for 2 ms RMS frames to fall to 25 % of their peak
    const fr = Math.max(16, Math.round(sr * 0.002));
    const nf = Math.floor(len / fr), env = new Float64Array(nf);
    for (let f = 0; f < nf; f++) {
      let s = 0; for (let i = 0; i < fr; i++) { const v = x[start + f * fr + i] - mean; s += v * v; }
      env[f] = Math.sqrt(s / fr);
    }
    let pe = 0, pv = 0; for (let f = 0; f < Math.min(nf, 10); f++) if (env[f] > pv) { pv = env[f]; pe = f; }
    let end = nf; // smoothed (3-frame) crossing
    for (let f = pe + 1; f < nf - 1; f++) { if ((env[f - 1] + env[f] + env[f + 1]) / 3 < 0.25 * pv) { end = f; break; } }
    const decayMs = Math.min((end - pe) * fr / sr * 1000, 150);
    return { peakHz: bi * df, centroidHz: sfw / (sw || 1), decayMs: Math.max(decayMs, 1), peakAmp };
  }

  function zs(a) {
    const m = a.reduce((s, v) => s + v, 0) / a.length;
    const sd = Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / a.length);
    return { z: a.map(v => (v - m) / (sd || 1)), sd };
  }

  /**
   * taps: features ordered bottom -> top at equal spacing.
   * Returns {ok, pct, lo, hi, conf, d, k, n, reason}. Refuses instead of guessing.
   */
  function analyze(taps) {
    const n = taps.length;
    if (n < 6) return { ok: false, n, reason: 'few', msg: 'Need at least 6 taps.' };
    const good = taps.every(t => t.peakAmp > 0.008 && t.peakAmp < 0.98);
    if (!good) return { ok: false, n, reason: 'level', msg: 'Some taps were too quiet or clipped. Tap a bit more firmly, phone near the cylinder.' };
    const A = zs(taps.map(t => Math.log(t.decayMs))), B = zs(taps.map(t => Math.log(t.centroidHz)));
    const spread = A.sd; // spread of log-decay across taps
    if (spread < 0.18) return { ok: false, n, reason: 'flat', msg: 'All taps sound alike, so no liquid line was found. The cylinder may be very full or nearly empty. Tap again from the very bottom.' };
    const s = A.z.map((v, i) => v + 0.5 * B.z[i]);
    let bestK = -1, bestD = 0;
    for (let k = 1; k < n; k++) {
      const L = s.slice(0, k), U = s.slice(k);
      const mL = L.reduce((p, v) => p + v, 0) / L.length, mU = U.reduce((p, v) => p + v, 0) / U.length;
      const ss = L.reduce((p, v) => p + (v - mL) ** 2, 0) + U.reduce((p, v) => p + (v - mU) ** 2, 0);
      const sd = Math.max(Math.sqrt(ss / Math.max(n - 2, 1)), 0.25);
      const d = (mU - mL) / sd; // liquid (lower) is damped: expect upper > lower
      const clean = Math.min(...U) > Math.max(...L);
      if (clean && d > bestD) { bestD = d; bestK = k; }
    }
    if (bestK < 0) return { ok: false, n, reason: 'noisy', msg: 'No clean change from "dull" to "ringing" going up. Check tapping order (bottom to top) and tap again.' };
    const edge = bestK === 1 || bestK === n - 1;
    const need = edge ? 3.0 : 2.5;
    if (bestD < need) return { ok: false, n, reason: 'weak', d: bestD, msg: 'The change is too weak to trust. Please tap again.' };
    const frac = bestK / n;
    return { ok: true, n, k: bestK, d: bestD, pct: Math.round(frac * 100),
             lo: Math.round(Math.max(0, frac - 0.5 / n) * 100), hi: Math.round(Math.min(1, frac + 0.5 / n) * 100),
             conf: bestD >= 4 && !edge ? 'high' : 'medium' };
  }

  /** Predict empty date from readings [{t (ms), pct}] using a straight-line fit. */
  function predictEmpty(readings, floorPct) {
    floorPct = floorPct == null ? 10 : floorPct;
    const r = readings.slice(-8);
    if (r.length < 2 || r[r.length - 1].t - r[0].t < 12 * 3600e3) return null;
    const t0 = r[0].t, xs = r.map(v => (v.t - t0) / 864e5), ys = r.map(v => v.pct);
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
    const slope = den ? num / den : 0; // % per day
    if (slope >= -0.3) return null;
    const last = r[r.length - 1];
    const dToEmpty = last.pct / -slope, dToRefill = Math.max(0, (last.pct - floorPct) / -slope);
    return { perDay: -slope, emptyAt: last.t + dToEmpty * 864e5, refillBy: last.t + dToRefill * 864e5 };
  }

  /** Synthetic tap for tests and the demo simulator (damped sine). */
  function synthTap(kind, sr, rnd) {
    rnd = rnd || Math.random;
    const n = Math.round(sr * 0.25), x = new Float32Array(n);
    const hollow = kind === 'hollow';
    const f = (hollow ? 1700 : 950) * (1 + (rnd() - 0.5) * 0.12);
    const tau = (hollow ? 0.075 : 0.016) * (1 + (rnd() - 0.5) * 0.3);
    const off = Math.round(sr * 0.004);
    for (let i = off; i < n; i++) {
      const t = (i - off) / sr;
      x[i] = 0.5 * Math.exp(-t / tau) * Math.sin(2 * Math.PI * f * t) + (rnd() - 0.5) * 0.004;
    }
    return x;
  }


  /** Find taps in a recorded clip (Float32Array mono). Returns an array of windows ready for tapFeatures. */
  function detectTaps(x, sr) {
    const hop = Math.round(sr * 0.005), nfr = Math.floor(x.length / hop), rms = new Float64Array(nfr);
    for (let f = 0; f < nfr; f++) { let s = 0; for (let i = 0; i < hop; i++) { const v = x[f * hop + i]; s += v * v; } rms[f] = Math.sqrt(s / hop); }
    const sorted = Array.from(rms).sort((a, b) => a - b);
    const floor = sorted[Math.floor(sorted.length * 0.5)] || 0, top = sorted[sorted.length - 1] || 0;
    const thr = Math.max(0.03, floor * 6, top * 0.25), out = [];
    let f = 0;
    while (f < nfr) {
      if (rms[f] > thr) {
        const pre = Math.round(sr * 0.012), st = Math.max(0, f * hop - pre), len = Math.round(sr * 0.19);
        const a = new Float32Array(Math.max(len, 8192)); a.set(x.subarray(st, Math.min(x.length, st + len)));
        out.push(a); f += Math.round(0.35 / 0.005);
      } else f++;
    }
    return out;
  }

  const api = { detectTaps, fftInPlace, tapFeatures, analyze, predictEmpty, synthTap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TakTak = api;
})(typeof self !== 'undefined' ? self : this);
