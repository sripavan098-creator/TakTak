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

The real samples are intentionally not stored in Git. With `TAKTAK_RUN_REAL=1 node test.js`, the suite additionally checks four local `rec1-4.pcm` fixtures (never committed) with attested ground truth: rec4 = sealed full cylinder, rec1-3 = ~30% cylinder camera takes — the full one must match the FULL signature and the partial ones must be honestly refused. Synthetic tests verify code behavior, not performance on all cylinders, phones, rooms, spoons, or LPG fill levels. The lab log can compare app estimates with gross/tare weights and export CSV; a larger validation dataset is still needed.

## Run

Serve this folder over HTTPS on an Android phone (for example, GitHub Pages), open `index.html`, allow microphone access, then use the browser's install prompt or “Add to Home screen.” A local file URL will not grant microphone access.

## Safety

TakTak has no emergency or safety function. If gas is smelled, do not use the app: open windows, avoid flames and switches, move away, and call India's LPG emergency line **1906**.
