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
process.exit(fails?1:0);
