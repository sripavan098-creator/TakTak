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
  for (let r = 0; r < 200; r++) { const a=run(n,k); if(a.ok){ok++;if(a.k===k)exact++;} }
  console.log(`n=${n} liquid=${k}: answered ${ok}/200, exact ${exact}/${ok}`);
  if (exact / Math.max(ok,1) < 0.95) fails++;
}
// A smaller, repeatable feature shift with modest tap-to-tap variation.
let weakOK=0, weakExact=0;
for(let r=0;r<100;r++){
  const taps=[];
  for(let i=0;i<12;i++){
    const upper=i>=6, jitter=()=>1+(rnd()-.5)*.16;
    taps.push({decayMs:(upper?48:40)*jitter(),centroidHz:(upper?1590:1500)*jitter(),peakHz:(upper?1284:1200)*jitter(),peakAmp:.08});
  }
  const a=T.analyze(taps); if(a.ok){weakOK++;if(a.k===6)weakExact++;}
}
console.log(`modest 20%-ish feature shift: answered ${weakOK}/100, exact ${weakExact}/${weakOK}`);
if(weakOK<75 || weakExact/Math.max(weakOK,1)<0.9) fails++;
let wrong=0;
for(let r=0;r<200;r++){if(run(10,0).ok)wrong++;if(run(10,10).ok)wrong++;}
console.log('uniform cylinders wrongly answered:',wrong,'/ 400'); if(wrong>8) fails++;
let mixedAns=0;
for(let r=0;r<400;r++){
  const taps=[];for(let i=0;i<10;i++)taps.push(T.tapFeatures(T.synthTap(rnd()<.5?'hollow':'liquid',sr,rnd),sr));
  if(T.analyze(taps).ok)mixedAns++;
}
console.log('random-order taps answered:',mixedAns,'/ 400'); if(mixedAns>8) fails++;
// Audio-path regression: three quiet taps embedded at one-second intervals.
const clip=new Float32Array(sr*4), times=[.5,1.5,2.5];
for(const at of times) for(let i=0;i<Math.round(sr*.20);i++){
  const t=i/sr; clip[Math.round(at*sr)+i]=.006*Math.exp(-t/.03)*Math.sin(2*Math.PI*1100*t);
}
const found=T.detectTaps(clip,sr).length;
console.log('quiet tap events detected:',found,'/ 3'); if(found!==3) fails++;
const f=T.tapFeatures(T.synthTap('hollow',sr,rnd),sr), g=T.tapFeatures(T.synthTap('liquid',sr,rnd),sr);
console.log('hollow features',f,'liquid features',g);
const day=864e5,now=Date.now();
console.log('forecast smoke test',T.predictEmpty([{t:now-6*day,pct:80},{t:now-3*day,pct:62},{t:now,pct:40}]));
process.exit(fails?1:0);
