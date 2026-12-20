# TakTak — LPG sound-gauge research prototype

TakTak explores whether a phone can estimate LPG liquid height from changes in the sound of a cylinder tapped bottom-to-top. It is an experimental prototype, not a certified gauge or safety device. It has not been calibrated on enough weighed real cylinders to claim a reliable gas-remaining estimate.

## Phone workflow

1. Select a supplier and the cylinder's **nominal net LPG fill mass in kg**. Choose a listed size or “Other — enter kg.” This is not the cylinder's water capacity in litres, tare weight, or gross weight.
2. Optionally save a cylinder photo and a spoon-reference photo. The “Read visible label on this device” action lazily loads Tesseract.js 5.1.1 and attempts local OCR of visible brand and kg text. It is OCR plus simple text matching, not a visual logo classifier. Suggestions must be checked and applied by the user. The image stays in browser storage and is not sent to TakTak; the OCR engine/model are downloaded when needed, so scanning requires internet access if they are not cached.
3. Choose video recording with sound, upload audio/video, or use the live microphone. Tap the cylinder bottom-to-top with the same spoon, at even spacing, about one second between strikes. For the truest ring sound prefer the live microphone or a recorder-app audio upload; camera apps process audio and can shorten the measured ring.

A photo of an opaque steel cylinder may help read its supplier or nominal capacity, but cannot show how much LPG remains. Some translucent composite designs expose a visible level; even then, a photo gives only a visual cue, not a validated gas-mass measurement. A number such as 16.5 kg may be tare or gross weight, so use the custom field only when it is actually the net LPG capacity.

The app can be installed as an Android home-screen PWA. Its shell is cached for offline opening. Microphone use requires HTTPS. Browser audio/video decoding varies by device; optional OCR needs a network connection when its engine/model are not cached.

## Calibration on real cylinders (20 Dec 2026, team getunlockD)

Two owner-recorded cylinders anchor the current constants in `core.js` (recordings stay private, never committed):

- **Full, sealed 14.2 kg cylinder** (recorder-app M4A): the pressurized vessel rings long — individual tap decays 176-438 ms (median 248 ms over 11 taps), median spectral centroid ~3065 Hz, dominant peak ~2.1 kHz. With the attested ground truth (seal intact = full), this clip defines the FULL signature: a uniform long-ring take with no gas-liquid boundary reports "Likely FULL" and asks for a weight check.
- **~30% cylinder** (camera videos): taps sound dull and stop quickly (median decay 38-60 ms). These takes are honestly refused with guidance to repeat using the live microphone and sweep the full height — never reported FULL.

Decay is sensitive to the recording chain, so the live-microphone path (echo cancellation, noise suppression and auto gain all disabled) or a recorder-app audio upload gives the most faithful measurement. Percentage readings remain experimental until more weighed cylinders are logged in the lab log.

## Accuracy: measured, not guaranteed

`accuracy.js` turns the lab log into an accuracy statement. A **physical cylinder** is one independent sample: repeated tests on the same cylinder are pooled into one cluster, so ten takes cannot become ten samples. The module reports per-test mean absolute error (MAE), RMSE, bias, median and 90th-percentile absolute error, and a 95% confidence interval from a cluster bootstrap over cylinders.

`ai.js` is an experimental 4-weight logistic regression fit to two cylinders. It is not loaded by the app and is not a validated second opinion; the physics detector in `core.js` remains primary until a grouped-by-cylinder holdout proves otherwise.

This round runs in **provisional mode**: one or more weighed, ID-labelled cylinders produce a figure labelled “Provisional”, and no confidence-interval gate is applied. Before you claim a measured accuracy result, change `ACC_MODE` in `index.html` from `'relaxed'` to `'strict'` to restore the full gate: **12 independent cylinders**, **2 in each fill band** (under 25%, 25-75%, over 75%), and an upper 95% CI for MAE at or below **10 percentage points**. In strict mode the app says “Accuracy not established” until that gate is met. In both modes it reports MAE, bias and share within ±10 pp, and still states that this is not a guarantee.

The lab log accepts a manually typed reading for a test done on another phone, and a weight-only record. A weight-only record is stored and exported but excluded from accuracy because there is no prediction to compare. Manual rows are counted but flagged, so the report never hides how much of the evidence was typed in.

The current calibration set is small — a sealed-full clip, a user-confirmed 10% clip, and earlier about-30% camera takes — so it is calibration evidence, not an accuracy dataset. The 10% label is owner-confirmed, not an independent scale measurement. In provisional mode it is enough to start trying the app, but it is not a guarantee. A defensible final claim needs weighed tests (gross, tare, nominal net fill) with a unique cylinder ID, one spoon and a full-height sweep, across at least 12 cylinders spanning the fill range. `node test.js` verifies the statistics with synthetic data; it cannot prove field accuracy.

### Field clips checked (20 Dec 2026)

Run through the app's own detector (`core.js`), not an external feature extractor:

- `taktak-full.m4a.mp4` — 9.24 s, 6 taps, median decay 148 ms. Refused as `weak`: no consistent boundary, and the ring is shorter than the 170 ms full-signature threshold. It is not certified FULL.
- `taktak_10 percent.m4a.mp4` — 12.33 s, 6 taps, median decay 39 ms. Refused as `dull`, the same honest refusal as the earlier ~30% camera clips.

Both are refusals, not numeric predictions, so neither is an accuracy sample. They confirm the refusal path. A different analyser that invents a percentage from these clips is not measuring the app.

The supplied full and 10% clips are wired in `recordings-manifest-live.csv` (full = hollow, 10% = damped) so they can be used as calibration anchors; the older two-clip fixtures are in `recordings-manifest.csv`. The 10% label is owner-confirmed, not weighed. Export their tap features with:

```sh
TAKTAK_FFMPEG=/path/to/ffmpeg node recordings-audit.js recordings-manifest-live.csv --features calibration-features.csv
```

They are one cylinder and two tests, with no held-out CV. That is enough for a calibration check, not for an accuracy claim.

The app also carries the **browser-decoded median features** of the two supplied clips as numeric reference anchors (no audio is embedded). On a fresh install, the full clip returns 100% and the near-empty clip returns **10% as a labelled reference match**, not as a measured percentage; the UI says the 10% label is owner-confirmed and unweighed. A different cylinder or phone still needs its own calibration or a clear boundary. The audit script deliberately stays uncalibrated, so it still reports the 10% clip as a refusal; the reference match is app-only.

### Usage forecast

`usage.js` shows ≈ N days of gas left from the first reading. The basis is always visible:

| Basis | When | Confidence |
| --- | --- | --- |
| `prior` | fewer than 2 readings, or less than 12 h apart | low — household prior 0.30 kg/day (sd 0.12), labelled "Typical-household estimate" |
| `mixed` | 2+ readings over 12 h, but fewer than 3 readings or under 72 h | medium |
| `observed` | 3+ readings over 72 h | high when residual sd is under 8 pct points, else medium |

Readings before the most recent upward jump over 25 pct are dropped, so a refill does not produce negative days. The result is clamped to 0–365 days. If the fitted usage is under 0.05 pct/day, the forecast says "Usage too low to estimate yet" instead of guessing.

The reminder lead is 1–7 days (default 3, `tt_lead`). When days left is at or below it, a banner appears with "Dismiss until next reading". Browser notifications are sent only after the user presses "Enable refill alerts"; permission is never requested unprompted.

### Languages

The header switcher changes the whole interface immediately, without a reload: English, తెలుగు and हिन्दी. It updates static labels, buttons, notes, tap guidance, result and refusal messages, calibration, lab log, forecast, reminder and accuracy labels. The choice is stored in `tt_lang`.

`i18n.js` holds 220 keys and a reverse lookup so switching from Telugu to Hindi to English works from any current language. `node test.js` checks that all three key sets are identical, no value is empty, placeholders match, and every static text block in `index.html` has a translation.

The voice selector is separate and keeps its `off` option. When the UI language changes, the voice language follows unless voice is off. If the browser has no speech engine, TakTak shows a one-time note and keeps all guidance on screen.

### Calibrate this phone (two clips)

For a live demo, upload one **full** clip and one **almost-empty** clip recorded on the same phone, at the same distance, with the same spoon. Set the empty clip's fill % from its weight and press **Save calibration**.

The app stores the medians of log decay, centroid and peak for both anchors. A new reading is scored against those anchors:

- a clear change between near-empty and full anchors gives a boundary percentage;
- all taps near the full anchor gives 100%;
- all taps near the near-empty anchor gives the empty clip's fill %;
- taps in between with no clear boundary are refused.

Calibration is stored in this browser and can be cleared. It is per phone and per room. Do not calibrate and claim accuracy on the same two clips; use a third, weighed cylinder to check. The two supplied clips can be used for calibration only: full as the full anchor, the 10% clip as the near-empty anchor with fill 10%.

The app refuses a pair whose median decay times differ by less than about 28% unless you tick **Use close anchors anyway** and confirm the near-empty fill. That path is for a labelled pair such as the supplied full and 10% clips, whose decay anchors are close. In close-anchor mode the app compares the median tap with each anchor and returns full or the confirmed near-empty percentage; it does not interpolate intermediate percentages. The calibration status and the result both say this is a two-state match, not a measured percentage. Without the tick, a near-empty clip that rings almost as long as the full clip is rejected: tap lower, in order, bottom to top, so the lowest tap is below the liquid line.

### Building a training set and auditing clips

`recordings-audit.js` runs the app's own detector and exports per-tap features. `train-ai.js` trains the experimental 4-weight classifier with grouped-by-cylinder cross-validation.

1. Record a full-height sweep, weigh the cylinder, and compute fill % as `(gross - tare) / capacity * 100`.
2. Write a manifest on the computer:

```csv
file,cylinder_id,test_id,fill_pct
recordings/c01-a.m4a,C01,T01,42
recordings/c01-b.m4a,C01,T02,38
```

3. Audit and export features:

```sh
node recordings-audit.js manifest.csv --features tap-features.csv
```

4. Train and review the held-out result:

```sh
node train-ai.js tap-features.csv --folds 6
```

5. Only after the grouped CV is credible:

```sh
node train-ai.js tap-features.csv --folds 6 --write --real
```

`--write` writes with warnings by default, so a small two-cylinder calibration can be tried now. Add `--strict` to refuse unless the full guard passes: **12 cylinders**, **3 answered held-out sweeps**, **MAE ≤10 pp**, and a result no worse than the current weights. Writing weights does not activate `ai.js`; the app must load it explicitly.

`fill_pct` is the weighed liquid height, not gas pressure. If a sweep does not cross the liquid line — for example a sealed-full clip recorded only on the upper wall — add an explicit `hollow` column to the tap CSV instead of deriving it from `fill_pct`. `recordings-audit.js` also accepts MP4/M4A when ffmpeg is installed, so it can audit RealImpact clips. RealImpact has no fill labels; use it for detector and feature robustness, not for fill training.

## Cylinder options and source basis

The combined selectable list contains verified Indian-market examples: **2, 4, 5, 8, 10, 12, 14.2, 17, 19, 35, 47.5 and 425 kg**, plus a custom capacity field. The options span portable/FTL, household, commercial and jumbo/industrial products; not every supplier or location offers every size. The list is not a promise of nationwide stock or eligibility.

Official supplier sources:

- [IndianOil / Indane product overview](https://iocl.com/indane-cooking-gas-overview), [Chhotu 5 kg](https://iocl.com/pages/chhotu-gas-cylinder), and [XtraLite Now 10 kg composite](https://iocl.com/pages/IndaneXtraliteNOW).
- [HPCL domestic LPG](https://www.hindustanpetroleum.com/pages/domestic-lpg) and [industrial/commercial LPG](https://www.hindustanpetroleum.com/pages/industrial-and-commercial-lpg).
- [Bharatgas Mini 5 kg](https://my.ebharatgas.com/bharatgas/LPGServices/BuyCylinder).
- [TotalEnergies India domestic LPG](https://totalenergies.in/lpg/domestic-lpg-gas-cylinder).
- [SUPERGAS home products](https://www.supergas.com/for-home), [4 kg domestic](https://www.supergas.com/for-home/our-products/4kg-lpg-cylinder), and [17 kg commercial](https://www.supergas.com/for-hotel/our-products/17-kg-lpg-cylinder).

## Audio segmentation and interpretation

- Each decoded upload is downmixed to mono and normalized to a stable peak, including AAC-decoded samples whose peaks exceed ±1. Flat-topped repeated samples are checked separately; codec overshoot alone is not treated as clipping.
- The high-pass envelope detector works from 250 Hz (dull, liquid-damped taps carry much of their energy below the old 900 Hz cut) and keeps a 500 ms response window; it suppresses re-triggers for 650 ms after a detected strike peak. This groups the “small, big, big” ringing peaks of one strike into one tap. Live capture collects a 600 ms tap response and waits another 300 ms before re-arming. Physical strikes should be about one second apart.
- Spectral shape uses an 8,192-sample FFT with the peak/centroid band widened to 100-5000 Hz; a separate 2 ms RMS envelope spans the full 500 ms response for ring duration. Duration is based on the last smoothed crossing above 25% of the response's global peak, so a delayed ring peak counts even when there are brief valleys between peaks.
- Taps that are hard-clipped or have no measurable ring (< 8 ms) are dropped instead of aborting the test; a sweep recorded top-to-bottom is detected and corrected. The analysis compares decay and spectral shape across taps and uses a shuffled-order significance gate; if no boundary is found, uniform takes are checked against the calibrated FULL signature, the uniform long-ring hint (possible near-empty), and the uniform-dull guidance, in that order.
- The supplied 12.82-second M4A (sealed full cylinder, owner-attested) was checked without adding the private recording to this repository: decoded peak about 1.717, normalized without a clipping refusal, detector found 10-11 windows, taps ring long (median decay 248 ms, median centroid ~3065 Hz). That clip calibrates the FULL signature described above.

`node test.js` runs deterministic synthetic regression tests: boundary recovery at several fill positions, a modest-feature-shift precision check, false-answer control on uniform and shuffled taps, quiet-tap detection, small/big/big grouping under variable strike strength and low-frequency noise, codec-overshoot normalization, hard-clipping detection, full-signature and dull-refusal checks, and top-down sweep recovery. To run the optional development fixture check, decode a mono float32 little-endian recording and run:

```sh
ffmpeg -i tap.m4a -f f32le -acodec pcm_f32le -ac 1 -ar 44100 sample.pcm
TAKTAK_SAMPLE_PCM=sample.pcm TAKTAK_SAMPLE_SR=44100 node test.js
```

The real samples are intentionally not stored in Git. With `TAKTAK_RUN_REAL=1 node test.js`, the suite additionally checks four local `rec1-4.pcm` fixtures (never committed) with attested ground truth: rec4 = sealed full cylinder, rec1-3 = ~30% cylinder camera takes — the full one must match the FULL signature and the partial ones must be honestly refused. Synthetic tests verify code behavior, not performance on all cylinders, phones, rooms, spoons, or LPG fill levels. The lab log compares app estimates with gross/tare weights, exports CSV, and feeds the accuracy gate in `accuracy.js`; a larger weighed, cylinder-labelled validation dataset is still needed.

## Run

Serve this folder over HTTPS on an Android phone (for example, Vercel or GitHub Pages), open `index.html`, allow microphone access, then use the browser's install prompt or “Add to Home screen.” A local file URL will not grant microphone access.

For a local phone demo without a deployment, serve the folder and reverse the port over USB:

```sh
python3 -m http.server 8000
adb reverse tcp:8000 tcp:8000
# open http://localhost:8000 on the Android phone
```

`localhost` is treated as a secure context by Chrome, so the microphone works. A plain `http://192.168.x.x:8000` LAN address is not secure and the microphone will be blocked.

## Safety

TakTak has no emergency or safety function. If gas is smelled, do not use the app: open windows, avoid flames and switches, move away, and call India's LPG emergency line **1906**.
