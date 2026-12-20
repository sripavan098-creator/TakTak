/* TakTak on-device AI: an experimental 4-weight logistic-regression tap classifier.
   Weights fit to two calibrated recordings (sealed full 14.2 kg vs ~30% cylinder, 20 Dec 2026).
   NOT loaded by index.html and NOT validated on held-out cylinders; it is not a second opinion
   in the app. The physics detector in core.js remains primary. Do not wire it in until it beats
   core.js on cylinders it was not trained on. */
(function (root) {
  'use strict';
  const W = [1.399, 1.071, 0.946, -21.246];
  function featurize(t){ return [Math.log(Math.max(1,t.decayMs)), Math.log(Math.max(1,t.centroidHz)), Math.log(Math.max(1,t.peakHz)), 1]; }
  function sigmoid(z){ return 1/(1+Math.exp(-z)); }
  function tapHollowProb(t){ const f=featurize(t); let z=0; for(let i=0;i<W.length;i++) z+=W[i]*f[i]; return sigmoid(z); }
  function estimate(taps){
    const clean=taps.filter(t=>t&&Number.isFinite(t.decayMs)&&t.decayMs>=8&&!t.clipped); const n=clean.length;
    if(n<6) return null;
    const p=clean.map(tapHollowProb); let bestK=-1,bestGap=0;
    for(let k=1;k<n;k++){ let lo=0,hi=0; for(let i=0;i<k;i++)lo+=p[i]; for(let i=k;i<n;i++)hi+=p[i]; lo/=k; hi/=(n-k); const gap=hi-lo; if(gap>bestGap){bestGap=gap;bestK=k;} }
    const sorted=[...p].sort((a,b)=>a-b); const separation=sorted[Math.floor(3*n/4)]-sorted[Math.floor(n/4)];
    if(bestGap<0.35||separation<0.30) return null;
    const frac=bestK/n; return { pct:Math.round(frac*100), conf:+Math.min(0.95,0.45+separation).toFixed(2), boundary:bestK, lo:Math.round(Math.max(0,frac-0.5/n)*100), hi:Math.round(Math.min(1,frac+0.5/n)*100), reason:'ai-boundary' };
  }
  function verdict(taps){
    const clean=taps.filter(t=>t&&Number.isFinite(t.decayMs)&&t.decayMs>=8&&!t.clipped); if(clean.length<6) return null;
    const p=clean.map(tapHollowProb).sort((a,b)=>a-b); const med=p[Math.floor(p.length/2)];
    if(med<0.30) return { label:'LIKELY LOW', conf:+(0.5+(0.30-med)).toFixed(2) };
    if(med>0.72) return { label:'LIKELY FULL / HIGH', conf:+(0.5+(med-0.72)).toFixed(2) };
    return { label:'MIXED - level detectable', conf:0.5 };
  }
  const api={ tapHollowProb, estimate, verdict, W };
  if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.TakTakAI=api;
})(typeof self!=='undefined'?self:this);
