# TakTak

**Know your gas before it runs out.** Tap an LPG cylinder with a spoon, bottom to top, and let the phone listen to how the ring changes.

[![Tap, listen, compare](docs/taktak-animation.svg)](docs/demo.html)

<p>
  <a href="https://taktak-amber.vercel.app/"><strong>Open the app</strong></a> ·
  <a href="docs/taktak-demo.mp4">Demo video</a> ·
  <a href="docs/taktak-pitch.pdf">Pitch deck</a> ·
  <a href="docs/demo.html">Animated explainer</a> ·
  <a href="DATA-PROVENANCE.md">Data provenance</a> ·
  <a href="https://iqoobuilderscup.reskilll.com/">iQOO Builders Cup</a>
</p>

TakTak is a phone-first research prototype built for the **iQOO Builders Cup — India Edition, Smart Living track**. It is not a certified gauge, a safety device, or a replacement for weighing a cylinder.

<table>
  <tr>
    <td><img src="docs/demo-full.png" width="300" alt="TakTak full-clip result: 100%"></td>
    <td><img src="docs/demo-near-empty.png" width="300" alt="TakTak near-empty result: 10%, labelled reference match"></td>
  </tr>
  <tr>
    <td><sub>Full clip: 100%</sub></td>
    <td><sub>Near-empty clip: 10% reference match, owner-confirmed and unweighed</sub></td>
  </tr>
</table>

## The idea

A steel LPG cylinder is a coupled shell and liquid column. Liquid mass and damping change the way the cylinder rings. But a hand tap is **broadband and never repeatable**: spoon angle, contact point, force, room and phone all vary. One exact hertz value is therefore the wrong signal.

TakTak compares **changes**, not exact frequencies:

- per tap, it measures **ring-down time**, **spectral centroid** and **resonance peak**;
- it uses **log-ratios, medians and dispersion (MAD)** so a hard or soft strike does not decide the answer;
- it looks for a **change across a bottom-to-top sweep** (the gas–liquid line);
- when the user calibrates, it compares the shift between a **full anchor** and a **near-empty anchor** for that phone.

The result is a percentage only when the evidence supports one. Otherwise the app refuses and asks for a better sweep. It does not invent a number from a weak clip.

## What is actually verified

One owner-recorded 14.2 kg cylinder, two recorder-app tests. Raw audio stays private and is never committed.

| Test | Browser-decoded medians | App result | Basis |
|---|---|---|---|
| Full, sealed cylinder | ~204 ms decay · ~2897 Hz centroid · ~1486 Hz peak | 100% | sealed cylinder, owner-attested |
| Near-empty | ~188 ms decay · ~3108 Hz centroid · ~2099 Hz peak | 10% | **reference match**; owner-confirmed, not weighed |

Individual taps in the full clip varied from **52–475 ms** and **770–2175 Hz**. That spread is the reason the detector uses medians and relative change, not one stable frequency.

The app includes the numeric medians of these two clips as **reference anchors** (no audio). They make the supplied demo reproducible: full → 100%, near-empty → a labelled 10% reference match. This is **not** an accuracy claim.

## What is not claimed

- No intermediate-fill accuracy.
- No universal calibration across phones, rooms, cylinders or recording chains.
- No scale-verified 10%. It is an owner-confirmed end point.
- No claim that a camera-app video is equivalent to a recorder-app M4A; camera processing shortens the ring.
- No trained AI model is shipped. `core.js` is the only detector.

See [DATA-PROVENANCE.md](DATA-PROVENANCE.md) for the complete real/synthetic record.

## Use it

1. Pick the supplier and nominal net LPG mass.
2. Optionally scan the cylinder label (local OCR) and save a spoon reference photo.
3. Upload a recorder-app audio/video clip, use the live microphone, or record video with sound.
4. Tap bottom to top, about one second apart, with the same spoon.

No cylinder nearby? Open **Demo without a cylinder** and run the labelled synthetic taps. That path runs the same detector; it is explicitly made-up data, not a field result.

The interface is available in **English, తెలుగు and हिन्दी**, installs as an Android PWA, and works offline after the first load. Photos and audio stay in the browser; there is no TakTak audio server.

## Run and test

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

`localhost` is a secure context in Chrome, so microphone capture works. A plain LAN IP over HTTP does not grant microphone access.

```sh
node test.js
node accuracy-test.js
```

`test.js` uses deterministic **synthetic** taps to check boundary recovery, strike-strength robustness, codec overshoot, clipping, full-signature checks, dull refusals, i18n completeness and the upload reference path. Synthetic tests verify code behaviour, not field accuracy.

`accuracy.js` turns a local lab log into MAE, RMSE, bias and a clustered confidence interval. It is set up for weighed, cylinder-labelled evidence; that evidence has not been collected yet.

## Repository map

| Path | What it is |
|---|---|
| `index.html`, `core.js` | the app and the acoustic detector |
| `accuracy.js`, `accuracy-test.js` | lab-log statistics and their tests |
| `recordings-audit.js` | local audit of recordings; no recordings are committed |
| `i18n.js` | English, Telugu and Hindi strings |
| `usage.js` | days-left forecast from logged readings |
| `iqoo-builders-cup/` | event landing page |
| `docs/` | animation and honest result screenshots |

## Privacy and safety

No raw recordings, user photos, manifests or private fixtures are in this repository or on the deployed site. The browser keeps captured audio and photos locally. The optional OCR engine is downloaded from a CDN when needed.

TakTak has no emergency function. If you smell gas, do not use the app: open windows, avoid flames and switches, move away, and call India's LPG emergency line **1906**.

## Team

Built by **team getunlockD** for the iQOO Builders Cup — India Edition, December 2026.
