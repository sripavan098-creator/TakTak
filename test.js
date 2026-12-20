const T = require('./core.js');
const sr = 48000;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function run(n, liquidTaps) {
  const taps = [];
  for (let i = 0; i < n; i++) taps.push(T.tapFeatures(T.synthTap(i < liquidTaps ? 'liquid' : 'hollow', sr, rnd), sr));
  return T.analyze(taps);
}
let fails = 0;
for (const [n, k] of [[10,3],[10,5],[10,7],[10,2],[12,6],[8,4]]) {
  let ok = 0, exact = 0;
  for (let r = 0; r < 200; r++) { const a=run(n,k); if(a.ok && a.pct<100){ok++;if(a.k===k)exact++;} }
  console.log(`n=${n} liquid=${k}: answered ${ok}/200, exact ${exact}/${ok}`);
  if (exact / Math.max(ok,1) < 0.95) fails++;
}
// A smaller, repeatable feature shift with modest tap-to-tap variation.
// The 12-tap sweep gives ~8% position error at this jitter: we require the exact
// boundary in >= 85% of answers and within one tap position in >= 93% of them.
let weakOK=0, weakExact=0, weakNear=0;
for(let r=0;r<100;r++){
  const taps=[];
  for(let i=0;i<12;i++){
    const upper=i>=6, jitter=()=>1+(rnd()-.5)*.16;
    taps.push({decayMs:(upper?48:40)*jitter(),centroidHz:(upper?1590:1500)*jitter(),peakHz:(upper?1284:1200)*jitter(),peakAmp:.08});
  }
  const a=T.analyze(taps); if(a.ok){weakOK++;if(a.k===6)weakExact++;if(Math.abs(a.k-6)<=1)weakNear++;}
}
console.log(`modest 20%-ish feature shift: answered ${weakOK}/100, exact ${weakExact}/${weakOK}, within-one ${weakNear}/${weakOK}`);
if(weakOK<75 || weakExact/Math.max(weakOK,1)<0.85 || weakNear/Math.max(weakOK,1)<0.93) fails++;
let wrong=0;
for(let r=0;r<200;r++){if(run(10,0).ok)wrong++;if(run(10,10).ok)wrong++;}
console.log('uniform synthetic cylinders wrongly answered:',wrong,'/ 400'); if(wrong>8) fails++;
let mixedAns=0;
for(let r=0;r<400;r++){
  const taps=[];for(let i=0;i<10;i++)taps.push(T.tapFeatures(T.synthTap(rnd()<.5?'hollow':'liquid',sr,rnd),sr));
  if(T.analyze(taps).ok)mixedAns++;
}
console.log('random-order synthetic taps answered:',mixedAns,'/ 400'); if(mixedAns>8) fails++;
// Audio-path regression: three quiet taps embedded at one-second intervals.
const clip=new Float32Array(sr*4), times=[.5,1.5,2.5];
for(const at of times) for(let i=0;i<Math.round(sr*.20);i++){
  const t=i/sr; clip[Math.round(at*sr)+i]=.006*Math.exp(-t/.03)*Math.sin(2*Math.PI*1100*t);
}
const found=T.detectTaps(clip,sr).length;
console.log('quiet tap events detected:',found,'/ 3'); if(found!==3) fails++;
// A single strike can create a small/big/big sequence of ring peaks. Count that response once.
const ringClip=new Float32Array(sr*12);
function pulse(dst,at,amp,f,tau){const start=Math.round(at*sr),len=Math.round(.045*sr);for(let i=0;i<len&&start+i<dst.length;i++){const t=i/sr;dst[start+i]+=amp*Math.exp(-t/tau)*Math.sin(2*Math.PI*f*t);}}
for(let i=0;i<10;i++){const t=.5+i*1.05;pulse(ringClip,t+.015,.035,1250,.010);pulse(ringClip,t+.055,.13,1570,.014);pulse(ringClip,t+.145,.085,1320,.018);}
const ringWindows=T.detectTaps(ringClip,sr), grouped=ringWindows.length, ringMs=T.tapFeatures(ringWindows[0],sr).decayMs;
console.log('small/big/big strike train grouped:',grouped,'/ 10; delayed ring duration:',Math.round(ringMs),'ms');
if(grouped!==10||ringMs<80||ringMs>500) fails++;
// Impact strength can vary substantially; low-level rumble/noise should not split one strike into extra taps.
const noisyClip=new Float32Array(sr*12), hitScale=[.55,1.45,.70,1.30,.60,1.40,.80,1.20,.65,1.35];
for(let i=0;i<noisyClip.length;i++)noisyClip[i]=.0008*(rnd()-.5)+.004*Math.sin(2*Math.PI*180*i/sr);
for(let i=0;i<10;i++){const t=.5+i*1.05,k=hitScale[i];pulse(noisyClip,t+.015,.035*k,1250,.010);pulse(noisyClip,t+.055,.13*k,1570,.014);pulse(noisyClip,t+.145,.085*k,1320,.018);}
const noisyGrouped=T.detectTaps(noisyClip,sr).length;
console.log('noisy 2.6x-strength strike train grouped:',noisyGrouped,'/ 10'); if(noisyGrouped!==10) fails++;
// AAC decoder output can exceed +/-1 without being clipped; normalize it instead of rejecting it.
const overshoot=new Float32Array([0,.2,1.715,-1.2,.1]), norm=T.normalizeClip(overshoot,.35);
const normPeak=overshoot.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
console.log('AAC-style overshoot normalized:',norm.peak.toFixed(3),'->',normPeak.toFixed(3),'hard clipped:',norm.clipped);
if(norm.clipped||Math.abs(normPeak-.35)>.002) fails++;
const flat=T.normalizeClip(new Float32Array([0,1,1,1,-1,-1,-1]),.35);
console.log('flat-top clipping detected:',flat.clipped); if(!flat.clipped) fails++;
// --- NEW: calibrated full-cylinder signature (measured on a sealed 14.2 kg cylinder) ---
// The sealed full cylinder RINGS LONG (median decay 248 ms, taps 176-438 ms).
let fullOK=0;
for(let r=0;r<100;r++){
  const taps=[];const j=()=>1+(rnd()-.5)*.18;
  for(let i=0;i<10;i++)taps.push({decayMs:240*j(),centroidHz:3000*j(),peakHz:2100*j(),peakAmp:.25});
  const a=T.analyze(taps); if(a.ok&&a.cal==='full-uniform'&&a.pct===100)fullOK++;
}
console.log('uniform long-ring full-band taps reported FULL:',fullOK,'/ 100'); if(fullOK<95) fails++;
// Uniform SHORT dull taps (the ~30% cylinder's camera recordings) must NOT be reported FULL.
let dullSafe=0;
for(let r=0;r<100;r++){
  const taps=[];const j=()=>1+(rnd()-.5)*.18;
  for(let i=0;i<10;i++)taps.push({decayMs:60*j(),centroidHz:2800*j(),peakHz:2174*j(),peakAmp:.2});
  const a=T.analyze(taps); if(!a.ok&&a.reason==='dull')dullSafe++;
}
console.log('uniform dull taps correctly not FULL:',dullSafe,'/ 100'); if(dullSafe<95) fails++;
// Out-of-band uniform sound (low hollow-like centroid) must NOT be reported FULL.
let bandSafe=0;
for(let r=0;r<100;r++){
  const taps=[];const j=()=>1+(rnd()-.5)*.18;
  for(let i=0;i<10;i++)taps.push({decayMs:60*j(),centroidHz:800*j(),peakHz:600*j(),peakAmp:.2});
  if(!T.analyze(taps).ok)bandSafe++;
}
console.log('out-of-band uniform taps NOT reported full:',bandSafe,'/ 100'); if(bandSafe<95) fails++;
// A sweep recorded top-to-bottom must still produce the correct percentage.
let revOK=0, revExact=0;
for(let r=0;r<100;r++){
  const taps=[];
  for(let i=0;i<10;i++) taps.push(T.tapFeatures(T.synthTap(i<4?'hollow':'liquid',sr,rnd),sr)); // hollow first = top-down take
  const a=T.analyze(taps); if(a.ok&&a.pct===60){revOK++;if(a.rev)revExact++;}
}
console.log(`top-down take recovered: answered ${revOK}/100, flagged reversed ${revExact}/${revOK}`);
// Sensitivity/FP trade-off: the p<=0.015 gate keeps false answers <=8/400; recovery
// must stay >= 90% with the reversed flag on every recovered answer.
if(revOK<90||revExact/Math.max(revOK,1)<0.95) fails++;
// A dud tap (no ring, < 8 ms) and one clipped tap must not abort the whole test.
{
  const taps=[];const j=()=>1+(rnd()-.5)*.18;
  for(let i=0;i<10;i++)taps.push({decayMs:240*j(),centroidHz:3000*j(),peakHz:2100*j(),peakAmp:.25});
  taps.push({decayMs:4,centroidHz:1000,peakHz:217,peakAmp:.16});            // dud
  taps.push({decayMs:240,centroidHz:3000,peakHz:2100,peakAmp:.3,clipped:true}); // clipped
  const a=T.analyze(taps);
  console.log('dud+clipped tolerated:',a.ok&&a.cal==='full-uniform'?`yes (n=${a.n})`:'no -> '+JSON.stringify(a));
  if(!(a.ok&&a.cal==='full-uniform'&&a.n===10)) fails++;
  const tooFew=T.analyze(taps.slice(0,4));
  if(tooFew.ok) fails++;
}
// --- optional real-recording fixture, set TAKTAK_RUN_REAL=1 with rec files present ---
// Ground truth (team getunlockD, 20 Dec 2026): rec4 = sealed FULL cylinder (m4a,
// recorder app); rec1-3 = ~30% cylinder (camera videos). The 30% videos are uniform
// dull takes, so the honest result there is a refusal, never FULL.
if(process.env.TAKTAK_RUN_REAL){
  const fs=require('fs');
  const expect={rec1:false,rec2:false,rec3:false,rec4:true};
  if(!fs.existsSync(`${__dirname}/rec1.pcm`)){ console.log('real-recording fixture: .pcm files not found, skipping (they are never committed).'); }
  else for(const name of ['rec1','rec2','rec3','rec4']){
    const bytes=fs.readFileSync(`${__dirname}/${name}.pcm`), x=new Float32Array(Math.floor(bytes.length/4));
    for(let i=0;i<x.length;i++)x[i]=bytes.readFloatLE(i*4);
    const srR=48000, level=T.normalizeClip(x,srR), feats=T.detectTaps(x,srR).map(w=>T.tapFeatures(w,srR));
    const a=T.analyze(feats), isFull=a.ok&&a.cal==='full-uniform';
    const pass=isFull===expect[name];
    console.log(`${name}: taps ${feats.length} -> ${a.ok?('FULL ('+a.cal+')'):('refused ('+a.reason+')')}  ${pass?'PASS':'FAIL'}`);
    if(!pass) fails++;
  }
}
const f=T.tapFeatures(T.synthTap('hollow',sr,rnd),sr), g=T.tapFeatures(T.synthTap('liquid',sr,rnd),sr);
console.log('hollow features',f,'liquid features',g);
const day=864e5,now=Date.now();
console.log('forecast smoke test',T.predictEmpty([{t:now-6*day,pct:80},{t:now-3*day,pct:62},{t:now,pct:40}]));
fails += require('./accuracy-test.js');
fails += require('./train-ai-test.js');
// --- two-anchor calibration ---
{
  const srC = 48000, fullTaps = [], emptyTaps = [];
  for (let i = 0; i < 10; i++) {
    fullTaps.push(T.tapFeatures(T.synthTap('hollow', srC, rnd), srC));
    emptyTaps.push(T.tapFeatures(T.synthTap('liquid', srC, rnd), srC));
  }
  const cal = T.calibrate(fullTaps, emptyTaps, { emptyFill: 10 });
  console.log('calibration anchors separated:', cal.ok); if (!cal.ok) fails++;
  const aF = T.analyze(fullTaps, cal), aE = T.analyze(emptyTaps, cal);
  console.log('calibrated full anchor:', aF.ok ? aF.pct + '% (' + aF.cal + ')' : 'refused', aE.ok ? aE.pct + '% (' + aE.cal + ')' : 'refused');
  if (!(aF.ok && aF.pct === 100 && aF.cal === 'anchor-full')) fails++;
  if (!(aE.ok && aE.pct === 10 && aE.cal === 'anchor-empty')) fails++;
  const mixed = [];
  for (let i = 0; i < 10; i++) mixed.push(T.tapFeatures(T.synthTap(i < 4 ? 'liquid' : 'hollow', srC, rnd), srC));
  const aM = T.analyze(mixed, cal);
  console.log('calibrated 40% sweep:', aM.ok ? aM.pct + '%' : 'refused (' + aM.reason + ')');
  if (!(aM.ok && Math.abs(aM.pct - 40) <= 10)) fails++;
  const same = T.calibrate(fullTaps, fullTaps, { emptyFill: 10 });
  console.log('identical anchors rejected:', !same.ok); if (same.ok) fails++;
  const closeTaps = fullTaps.map(t => Object.assign({}, t, { decayMs: t.decayMs * 0.9 }));
  const close = T.calibrate(fullTaps, closeTaps, { emptyFill: 10 });
  console.log('clips too close in decay rejected:', !close.ok, close.ok ? '' : '(' + close.reason + ')'); if (close.ok) fails++;
  const cFull = Array.from({ length: 6 }, () => ({ decayMs: 198, centroidHz: 2926, peakHz: 1488, clipped: false }));
  const cEmpty = Array.from({ length: 6 }, () => ({ decayMs: 171, centroidHz: 3015, peakHz: 1828, clipped: false }));
  const forced = T.calibrate(cFull, cEmpty, { emptyFill: 10, allowClose: true });
  const fF = forced.ok ? T.analyze(cFull, forced) : {}, fE = forced.ok ? T.analyze(cEmpty, forced) : {};
  console.log('confirmed close anchors:', forced.ok && forced.close, fF.ok ? fF.pct + '%' : 'refused', fE.ok ? fE.pct + '%' : 'refused');
  if (!(forced.ok && forced.close && fF.ok && fF.pct === 100 && fE.ok && fE.pct === 10 && fE.close)) fails++;
}
// --- supplied near-empty reference (app only; audit stays uncalibrated) ---
{
  const ref = Array.from({ length: 6 }, () => ({ decayMs: 187.57369614512473, centroidHz: 3108.47610168125, peakHz: 2099.4873046875, clipped: false }));
  const r = T.analyze(ref, null, { reference: true });
  console.log('supplied near-empty reference:', r.ok ? r.pct + '% (' + r.cal + ')' : 'refused');
  if (!(r.ok && r.cal === 'reference-empty' && r.pct === 10)) fails++;
  const raw = T.analyze(ref);
  console.log('reference is opt-in; raw audit:', raw.ok ? raw.pct + '%' : 'refused (' + raw.reason + ')');
  if (raw.ok) fails++;
}
// --- i18n ---
{
  const I = require('./i18n.js'), fs = require('fs');
  const keys = Object.keys(I.STRINGS.en).sort();
  let bad = 0;
  for (const lang of ['te', 'hi']) {
    const lk = Object.keys(I.STRINGS[lang]).sort();
    if (lk.length !== keys.length || lk.some((k, i) => k !== keys[i])) { console.log('i18n key mismatch', lang); bad++; }
    for (const k of keys) if (!I.STRINGS[lang][k] || !String(I.STRINGS[lang][k]).trim()) { console.log('i18n empty', lang, k); bad++; }
  }
  for (const k of keys) {
    const ph = new Set([...String(I.STRINGS.en[k]).matchAll(/\{(\w+)\}/g)].map(m => m[1]));
    for (const lang of ['te', 'hi']) {
      const lph = new Set([...String(I.STRINGS[lang][k]).matchAll(/\{(\w+)\}/g)].map(m => m[1]));
      if (ph.size !== lph.size || [...ph].some(x => !lph.has(x))) { console.log('i18n placeholder mismatch', lang, k); bad++; }
    }
  }
  const html = fs.readFileSync('index.html', 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const chunks = [...new Set([...html.matchAll(/>([^<>]+)</g)].map(m => m[1].replace(/\s+/g, ' ').trim()).filter(t => t && t.split(' ').length > 3))];
  const missing = chunks.filter(t => !I.STATIC[t]);
  if (missing.length) { console.log('i18n static text missing:', missing); bad++; }
  I.setLang('te');
  if (!/^[\u0C00-\u0C7F]/.test(I.t('start'))) { console.log('i18n Telugu switch failed'); bad++; }
  I.setLang('hi');
  if (!/^[\u0900-\u097F]/.test(I.t('start'))) { console.log('i18n Hindi switch failed'); bad++; }
  I.setLang('en');
  if (I.t('forecast.headMany', { n: 5 }) !== '≈ 5 days of gas left') { console.log('i18n placeholder render failed'); bad++; }
  console.log('i18n keys', keys.length, 'static chunks', chunks.length, 'problems', bad);
  fails += bad;
}
// --- usage forecast ---
{
  const U = require('./usage.js'), now = Date.now(), day = 864e5;
  const prior = U.estimateUsage([{ t: now, pct: 80 }], 14.2);
  console.log('usage prior daysLeft', prior.daysLeft.toFixed(1), 'basis', prior.basis, 'conf', prior.conf);
  if (!(prior.daysLeft >= 15 && prior.daysLeft <= 45 && prior.basis === 'prior' && prior.conf === 'low')) fails++;
  const obs = U.estimateUsage([{ t: now - 6 * day, pct: 90 }, { t: now - 4 * day, pct: 80 }, { t: now - 2 * day, pct: 70 }, { t: now, pct: 60 }], 14.2);
  console.log('usage observed kg/day', obs.kgPerDay.toFixed(2), 'basis', obs.basis, 'conf', obs.conf);
  if (!(obs.kgPerDay >= 0.568 && obs.kgPerDay <= 0.852 && obs.basis === 'observed' && obs.conf === 'high')) fails++;
  const reset = U.estimateUsage([{ t: now - 6 * day, pct: 80 }, { t: now - 4 * day, pct: 60 }, { t: now - 2 * day, pct: 40 }, { t: now - 1 * day, pct: 95 }, { t: now, pct: 90 }], 14.2);
  console.log('usage refill reset lastPct', reset.lastPct, 'n', reset.n, 'daysLeft', reset.daysLeft.toFixed(1));
  if (!(reset.lastPct === 90 && reset.n === 2 && reset.daysLeft > 0)) fails++;
  const rising = U.estimateUsage([{ t: now - 3 * day, pct: 40 }, { t: now - 2 * day, pct: 50 }, { t: now, pct: 60 }], 14.2);
  console.log('usage rising daysLeft', rising.daysLeft, 'note', rising.note);
  if (!(rising.daysLeft === null && /too low/.test(rising.note))) fails++;
  const full = U.estimateUsage([{ t: now, pct: 100 }]);
  if (!(full.daysLeft <= 365 && full.capacityKg === 14.2)) fails++;
}
process.exit(fails?1:0);
