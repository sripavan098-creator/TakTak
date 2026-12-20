# Data provenance and honest limits

This file records what is real, what is synthetic, and what is not claimed. It is intentionally short so a reviewer can check it in one pass.

## Not in this repository

- No raw audio or video is committed or deployed. The supplied `.m4a` files, camera videos, `.pcm` fixtures, calibration CSVs and manifests are local-only and excluded by `.gitignore` and `.vercelignore`.
- No private customer, user or personal data is included.
- No trained model or training script is shipped. The app uses `core.js` only.

## Supplied recordings used for calibration

Both files were recorded on one phone with the same cylinder. Raw audio is not in the repo.

| File | Role | Basis |
|---|---|---|
| `Sunday, 11h26m am.m4a` | full | sealed 14.2 kg cylinder; owner attests the seal was intact |
| `Sunday, 11h28m am.m4a` | near-empty | owner-confirmed about 10%; **not weighed on a scale** |

Browser-decoded medians observed from those files (not universal constants):

| Test | Median decay | Median centroid | Median peak |
|---|---:|---:|---:|
| Full | 204 ms | ~2897 Hz | ~1486 Hz |
| Near-empty | 188 ms | ~3108 Hz | ~2099 Hz |

Individual full-clip taps varied from 52 to 475 ms decay and 770 to 2175 Hz peak. That spread is the reason the detector uses medians, dispersion and relative change, not exact frequency equality.

## Screenshots and animation

`docs/demo-full.png` and `docs/demo-near-empty.png` are actual app screenshots from the two supplied clips; no audio is embedded. `docs/taktak-animation.svg` is an explanatory illustration, not measured data. The near-empty screenshot carries the reference-match label.

## Built-in reference anchors

`core.js` contains numeric medians of those two clips as reference anchors. They contain no audio. The app uses them only to return a labelled **reference match** for the supplied near-empty file on a fresh install:

- full → 100%;
- near-empty → 10%, with the UI stating that 10% is owner-confirmed and not a measured percentage.

A different cylinder, phone or recording chain still needs its own calibration or a clear boundary. The audit script deliberately does not use the reference match.

## Synthetic data

`test.js` and `accuracy-test.js` use synthetic taps and synthetic lab rows to test code behavior, statistics and refusals. Synthetic data is labelled as such and is not presented as field accuracy.

## What is not claimed

- No intermediate fill accuracy.
- No validated accuracy across phones, rooms, cylinders or recording chains.
- No scale-verified 10%. It is an owner-confirmed near-empty end point.
- No claim that a camera-app video is equivalent to a recorder-app M4A.

A defensible field claim needs weighed tests (gross, tare and nominal net fill), a unique cylinder ID per sample, one spoon, a full-height sweep, and enough independent cylinders across the fill range. The app's lab log and `accuracy.js` are set up to record that evidence; it has not been collected yet.
