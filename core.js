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
    // Keep the stable 8k spectral window; measure ring duration across the full 240 ms response below.
    const N = 8192;
    let mean = 0; for (let i = 0; i < x.length; i++) mean += x[i]; mean /= x.length;
    // align window to the strongest sample in the first 40 ms
    let pk = 0, pi = 0; const lim = Math.min(x.length, Math.round(sr * 0.04));
    for (let i = 0; i < lim; i++) { const a = Math.abs(x[i] - mean); if (a > pk) { pk = a; pi = i; } }
    const start = Math.max(0, pi - 32);
    let peakAmp = 0;
    const re = new Float64Array(N), im = new Float64Array(N);
    const responseLen = Math.min(x.length - start, Math.round(sr * 0.24));
    const len = Math.min(N, responseLen);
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
    // Ring duration: include later sub-peaks and ignore brief valleys between them.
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
    const decayMs = Math.min((lastAbove - pe + 1) * fr / sr * 1000, 240);
    return { peakHz: bi * df, centroidHz: sfw / (sw || 1), decayMs: Math.max(decayMs, 1), peakAmp, clipped: hasFlatTop(x) };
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
    if (taps.some(t => !t || !Number.isFinite(t.decayMs) || !Number.isFinite(t.centroidHz) || !Number.isFinite(t.peakHz) || t.clipped)) {
      return { ok: false, n, reason: 'level', msg: 'A tap clipped or could not be measured. Move the phone slightly back and repeat.' };
    }
    // Normalize sound-shape features, not loudness: phone distance and mic gain vary widely.
    const cols = [
      taps.map(t => Math.log(Math.max(1, t.decayMs))),
      taps.map(t => Math.log(Math.max(1, t.centroidHz))),
      taps.map(t => Math.log(Math.max(1, t.peakHz)))
    ];
    const med = a => { const b = [...a].sort((x,y)=>x-y); return b[Math.floor(b.length/2)]; };
    const zs = cols.map(a => {
      const m = med(a), mad = med(a.map(v => Math.abs(v-m)));
      const mean = a.reduce((p,v)=>p+v,0)/n;
      const sd = Math.sqrt(a.reduce((p,v)=>p+(v-mean)**2,0)/n);
      const scale = Math.max(1.4826*mad, sd*0.55, 0.045);
      return a.map(v => (v-m)/scale);
    });
    const weights = [0.55, 0.30, 0.15];
    const score = taps.map((_,i) => zs.reduce((s,col,j)=>s+weights[j]*col[i],0));
    function bestSplit(values) {
      let kBest=-1, strengthBest=0, effectBest=0, orderBest=0;
      for(let k=1;k<n;k++){
        const L=values.slice(0,k), U=values.slice(k);
        const mL=L.reduce((a,b)=>a+b,0)/L.length, mU=U.reduce((a,b)=>a+b,0)/U.length;
        const vL=L.reduce((s,v)=>s+(v-mL)**2,0)/L.length, vU=U.reduce((s,v)=>s+(v-mU)**2,0)/U.length;
        const effect=(mU-mL)/Math.sqrt((vL+vU)/2+0.10**2);
        let wins=0,pairs=0;
        for(const lo of L) for(const hi of U){wins+=hi>lo?1:hi===lo?0.5:0;pairs++;}
        const order=wins/pairs, strength=effect*Math.sqrt((2*k*(n-k))/n);
        if(strength>strengthBest){kBest=k;strengthBest=strength;effectBest=effect;orderBest=order;}
      }
      return {k:kBest,strength:strengthBest,effect:effectBest,order:orderBest};
    }
    const observed=bestSplit(score), bestK=observed.k, bestScore=observed.strength, bestEffect=observed.effect, bestOrder=observed.order;
    const edge=bestK===1 || bestK===n-1;
    let pValue=1;
    if(bestK>0){
      // Compare the strongest observed boundary with shuffled tap order. This controls
      // the false-positive risk from trying many possible boundaries in a short sequence.
      let seed=0x51f15e;
      for(const v of score) seed=(Math.imul(seed,31)+Math.round((v+20)*10000))>>>0;
      const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      let atLeast=0; const trials=199;
      for(let r=0;r<trials;r++){
        const shuffled=score.slice();
        for(let i=n-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
        if(bestSplit(shuffled).strength>=bestScore) atLeast++;
      }
      pValue=(atLeast+1)/(trials+1);
    }
    const minimum=edge?2.0:1.25;
    if(bestK<0 || bestEffect<(edge?0.45:0.25) || bestOrder<(edge?0.68:0.60) || bestScore<=minimum || pValue>0.02){
      return {ok:false,n,reason:'weak',p:pValue,msg:'No clear sound boundary was found. This does not tell whether the cylinder is full or empty. Repeat with evenly spaced taps, or compare against a measured weight.'};
    }
    const frac=bestK/n;
    return { ok:true,n,k:bestK,d:bestScore,pct:Math.round(frac*100),
      lo:Math.round(Math.max(0,frac-0.5/n)*100),hi:Math.round(Math.min(1,frac+0.5/n)*100),
      conf:!edge && bestEffect>=0.9 && bestOrder>=0.78 && pValue<=0.01 ? 'high' : 'medium', effect:+bestEffect.toFixed(2), order:+bestOrder.toFixed(2), p:+pValue.toFixed(3) };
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
    // A one-pole high-pass gates on impact transients rather than speech/room rumble.
    const hop=Math.max(1,Math.round(sr*0.01)), nfr=Math.floor(x.length/hop), rms=new Float64Array(nfr);
    if(!nfr) return [];
    const alpha=Math.exp(-2*Math.PI*900/sr); let xp=0,yp=0;
    for(let f=0;f<nfr;f++){
      let sum=0;
      for(let i=0;i<hop;i++){const v=x[f*hop+i], y=alpha*(yp+v-xp);xp=v;yp=y;sum+=y*y;}
      rms[f]=Math.sqrt(sum/hop);
    }
    const sorted=Array.from(rms).sort((a,b)=>a-b), floor=sorted[Math.floor((nfr-1)*0.2)]||0, top=sorted[nfr-1]||0;
    const thr=Math.max(floor*3,top*0.08,0.001), out=[];
    // One physical strike can produce several rising envelope peaks as the shell rings.
    // Keep those in the same 240 ms response window and suppress re-triggers for 650 ms.
    // This remains below the roughly one-second spacing requested between physical taps.
    const pre=Math.round(sr*0.02), len=Math.round(sr*0.24), refractory=Math.ceil(0.65*sr/hop);
    let f=0,last=-refractory;
    while(f<nfr){
      if(rms[f]>thr && f-last>=refractory){
        const scanEnd=Math.min(nfr,f+Math.ceil(0.06*sr/hop)); let peak=f;
        for(let j=f+1;j<scanEnd;j++) if(rms[j]>rms[peak]) peak=j;
        if(rms[peak]>=Math.max(floor*3.5,top*0.11,0.0012)){
          const onset=Math.max(0,f*hop-pre), a=new Float32Array(Math.max(len,8192));
          a.set(x.subarray(onset,Math.min(x.length,onset+len))); out.push(a); last=f;
          f=Math.max(f+1,peak+refractory); continue;
        }
      }
      f++;
    }
    return out;
  }

  const api = { detectTaps, fftInPlace, tapFeatures, analyze, predictEmpty, synthTap, normalizeClip, hasFlatTop };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TakTak = api;
})(typeof self !== 'undefined' ? self : this);
