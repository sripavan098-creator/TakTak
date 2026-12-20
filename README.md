# TakTak — LPG sound-gauge research prototype

TakTak explores whether a phone can estimate LPG level from the change in sound when a steel cylinder is tapped bottom-to-top. It is a research prototype, not a certified gauge. A positive result is an estimate of liquid height, not a safety reading. It must be tested against real cylinders and measured weights before accuracy can be claimed.

## Phone workflow

1. Select the gas company and cylinder size (shown in kg; LPG cylinder capacity is not entered in litres). The supported list includes Indane, HP Gas, Bharatgas, Reliance Gas and TotalEnergies Gas, plus a custom “Other” option.
2. Optionally take or choose a cylinder photo and a spoon-reference photo. They are stored in local browser storage on that phone. AI identification from a cylinder photo is not implemented; the company and size are manual inputs.
3. Choose a capture route: record video with its sound, upload an existing audio/video recording, or use live microphone capture. The app asks for evenly spaced taps from bottom to top.

The shell can be installed as an Android home-screen PWA and cached for offline opening. Microphone access requires the site to be served over HTTPS. Browser audio/video decoding support varies by device.

## Run

Serve this folder over HTTPS on an Android phone (for example, GitHub Pages), open `index.html`, allow microphone access, and use the browser’s “Install app” prompt or “Add to Home screen”. A local file URL will not grant microphone access. `node test.js` runs deterministic synthetic tests only.

## Audio detection changes

- Live capture uses shorter processing blocks, an adaptive ambient-noise threshold and a lower transient gate rather than the former hard 0.03 RMS threshold.
- Uploaded low-level clips are normalized before tap finding; clipping is not normalized away.
- Analysis compares decay and spectral shape across taps, tolerates individual inconsistent taps, and uses a shuffled-order significance gate to avoid reporting a boundary from arbitrary variation.
- Synthetic tests can check code behavior and sensitivity, but cannot prove performance on an actual cylinder, phone microphone, room, spoon, or LPG fill level. The supplied 8.9-second sample video produced 12 candidate impact windows; because their features did not show a statistically clear upward change, the detector refused to estimate a percentage. This is an audio-path check, not a validation of real-cylinder accuracy.

## What is not yet proven or implemented

- The sound-to-level relationship on real cylinders has not been validated. Synthetic simulator results are not evidence of real accuracy.
- The automatic image recognition of cylinder type/company/size is planned, not available.
- Accuracy, small-change detection, supported-phone behavior, and comparison with cylinder weights require a real-world test dataset. The lab log can record estimates beside gross/tare weights and export CSV.
- No emergency/safety function: if gas is smelled, do not use the app. Open windows, avoid flames and switches, move away, and call India LPG emergency line 1906.
