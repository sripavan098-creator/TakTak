const T = require('./core.js'); const sr = 48000;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function run(n, liquidTaps) {
  const taps = []; for (let i = 0; i < n; i++) taps.push(T.tapFeatures(T.synthTap(i < liquidTaps ? 'liquid' : 'hollow', sr, rnd), sr));
  return T.analyze(taps);
}
let fails = 0;
for (const [n, k] of [[10,3],[10,5],[10,7],[10,2],[12,6],[8,4]]) {
  let ok = 0, err = [];
  for (let r = 0; r < 200; r++) { const a = run(n, k); if (a.ok) { ok++; err.push(Math.abs(a.k - k)); } }
  const exact = err.filter(e => e === 0).length;
  console.log(`n=${n} liquid=${k}: answered ${ok}/200, exact ${exact}/${ok}`);
  if (exact / Math.max(ok,1) < 0.95) fails++;
}
// all hollow / all liquid must refuse
let wrong = 0; for (let r = 0; r < 200; r++) { if (run(10, 0).ok) wrong++; if (run(10, 10).ok) wrong++; }
console.log('uniform cylinders wrongly answered:', wrong, '/ 400'); if (wrong > 8) fails++;
// random noise order must mostly refuse
let fp = 0; for (let r = 0; r < 400; r++) { const taps = []; for (let i = 0; i < 10; i++) taps.push(T.tapFeatures(T.synthTap(rnd() < .5 ? 'hollow' : 'liquid', sr, rnd), sr)); const a = T.analyze(taps); if (a.ok && !(a.k)) fp++; }
let mixedAns = 0; for (let r = 0; r < 400; r++) { const taps = []; for (let i = 0; i < 10; i++) taps.push(T.tapFeatures(T.synthTap(rnd() < .5 ? 'hollow' : 'liquid', sr, rnd), sr)); if (T.analyze(taps).ok) mixedAns++; }
console.log('random-order taps answered (should be low):', mixedAns, '/ 400');
const f = T.tapFeatures(T.synthTap('hollow', sr, rnd), sr), g = T.tapFeatures(T.synthTap('liquid', sr, rnd), sr);
console.log('hollow', f, '\nliquid', g);
const day = 864e5, now = Date.now();
console.log(T.predictEmpty([{t: now - 6*day, pct: 80}, {t: now - 3*day, pct: 62}, {t: now, pct: 40}]));
process.exit(fails ? 1 : 0);
