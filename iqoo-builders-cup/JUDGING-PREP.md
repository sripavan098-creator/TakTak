# iQOO Builders Cup — judging prep for TakTak

Checked against the official pages on **20 Dec 2026**. The event pages can change; re-check before you submit.

Official sources:

- Programme, tracks, scoring and FAQ: <https://iqoobuilderscup.reskilll.com/>
- Terms and conditions: <https://iqoobuilderscup.reskilll.com/terms/>
- Registration and submissions: <https://iqoobuilderscup.reskilll.com/portal/#signup>
- Event WhatsApp community: <https://chat.whatsapp.com/Cjvi8MXS9My4STvfxkdFBj>
- HackTracker dashboard: <https://hacktracker.reskilll.com/login>
- Public HackTracker setup guide: <https://github.com/saijadhav369/iQOO-HackTracker-by-Reskilll/blob/main/SETUP-GUIDE.md>

## 1. The clock

| Date | What |
|---|---|
| Dec 9–15 | Registration closed at 23:59 IST on Dec 15. If you did not register, there is no late entry. |
| Dec 16 | 100 teams shortlisted. |
| Dec 16–20 | Round 2 prototype build. **Prototype submission is due today, Dec 20, 2026.** Confirm the exact time on the portal. |
| Dec 21–22 | Mentor evaluation. Top 15 announced Dec 22. |
| Dec 22–23 | Finalists RSVP. A team that misses RSVP or cannot attend can be replaced. |
| Dec 26–27 | Final in Bengaluru. Check-in on the morning of Dec 26; the 30-hour clock starts the same day. Builds freeze on Dec 27; all 15 teams pitch live. |

**Tonight is the highest-value deadline.** A perfect final demo does not help if the Round 2 prototype is late or missing. Submit the repo link, demo video and any required fields on the Reskilll portal before 23:59 IST, then use the remaining time for the final plan.

## 2. What the official page scores

### Round 1 — the idea (100)

| Criterion | Points |
|---|---:|
| Innovation | 25 |
| Mobile relevance | 25 |
| Feasibility | 25 |
| Real-world impact | 25 |

### Round 2 — the prototype (100)

| Criterion | Points | What it rewards |
|---|---:|---|
| Technical merit and feasibility | 35 | A real, working detector; honest limits; reproducible tests. |
| Innovation | 20 | A new use of the phone, not a wrapper around an API. |
| Business viability | 20 | A credible user, market, model and route to a pilot. |
| Phone readiness | 15 | Installable, runs on Android, uses phone hardware, survives a demo. |
| Presentation, on the team video | 10 | A short video that shows the build and the team. |

### The Final (published weights)

| Criterion | Points |
|---|---:|
| Working solution on the iQOO 16 | 30 |
| Use of AI and the phone | 20 |
| HackTracker performance and integrity | 10 |
| Innovation and track fit | 15 |
| Business viability | 15 |
| Pitch | 10 |

These add up to 100, and the "60 of 100" line is the phone-facing part: working solution 30 + AI/phone 20 + HackTracker 10. The live page on 20 Dec 2026 showed these values; re-check it before the Final because event pages can change. If your saved copy shows different weights, use the live page and screenshot it with the date.

**HackTracker's 10 points are not the same formula as the HackTracker leaderboard.** The public setup guide describes a separate "composite build score" with weights such as Office Kit minutes (0.30), compile spikes (0.15), typing density (0.15), battery drain (0.10), thermal headroom (0.10), hardware redline (0.10), performance-mode minutes (0.10), minus crashes and idle warnings. Use that list as a signal of what the organisers value. Do not try to game the tracker; the terms make tampering a disqualification.

### How judging works

- At least two independent evaluators score every entry.
- If their scores differ by 30% or more, the entry is re-reviewed.
- No mentor scores a team they mentored.
- AI-assisted checks help, but never reject an entry on their own.
- Ties go to the higher technical score.
- The evaluators' and jury's decisions are final.

## 3. Eligibility and integrity rules that can disqualify you

- Teams of one to three; one team per person; all members residents of India and 18 or older on Dec 9, 2026.
- Employees of vivo/Newdev and their agencies, their immediate family, mentors, evaluators and jury members cannot take part.
- Government officials, employees of competing phone brands, and journalists/reviewers must declare their status.
- Every solution must be a mobile experience built for and presented on the iQOO 16; AI may run on the phone, in the cloud or both, but the phone must be central.
- All work must be original and built inside the hackathon window. Open-source libraries, frameworks and models are allowed with attribution. **Carrying in a completed product is not allowed.**
- Repositories, demo videos and pitch decks must be on the Reskilll platform before each deadline.
- At the Final, the repo is locked at the build freeze and checked against the HackTracker record.
- Do not root, modify, lend, sell or open the loaned iQOO 16. Do not store personal data or sign in to personal accounts on it.
- Tampering with, disabling, reverse-engineering or working around HackTracker or device security is an immediate disqualification.
- Do not use iQOO or vivo names, logos or device images in published material except as the organiser permits.

## 4. What this means for TakTak

TakTak is a mobile-first acoustic gauge: the phone's microphone hears how a cylinder rings, the detector finds the liquid boundary in a bottom-to-top sweep, and a per-phone two-anchor calibration handles a sealed-full or near-empty cylinder. Camera OCR reads the label; the UI speaks English, Telugu and Hindi; audio and photos stay in the browser.

### Expected score map (honest, before the final)

| Criterion | Max | Realistic now | Why | What raises it |
|---|---:|---:|---|---|
| Working solution on phone | 30 | 20–25 | PWA works, but it is not a native APK and the close-anchor path is two-state. | Installed PWA on the iQOO 16; live sweep; camera; offline; no crash. |
| Use of AI and the phone | 20 | 12–15 | On-device OCR is a neural network; the acoustic detector is a calibrated statistical model, not an LLM. | Make OCR and on-device inference visible in the demo; add a model card; show camera + mic + NPU/GPU pressure. |
| HackTracker performance and integrity | 10 | 5–8 | A PWA in Chrome may record fewer taps than Office Kit or a standard Android view. | Use Office Kit for the build; keep the phone active; camera and inference runs; performance mode; no crashes or tamper. |
| Innovation and track fit | 15 | 10–12 | The tap test is known practice; the phone-only, multilingual, privacy-first implementation is the new part. | Show the boundary detector and calibration, not just a percentage. |
| Business viability | 15 | 8–11 | Large user need, but accuracy, distribution and monetisation are unproven. | One clear segment, unit economics, pilot plan, honest risks. |
| Pitch | 10 | 7–8 | Strong story; needs a tight 3-minute arc and a reliable live demo. | Rehearse; backup video; one metric; one ask. |

Target: **72–82**. The fastest points are phone readiness, a reliable demo, and a crisp business slide. The slowest is field accuracy; do not fake it.

## 5. Tonight: Round 2 submission checklist

- [ ] Public repo link (or the link the portal asks for) opens without login.
- [ ] README states what works, what does not, how to run, and the calibration evidence.
- [ ] Demo video: 2–3 minutes, phone screen visible, microphone audible, no private data. Check the portal's limit.
- [ ] Hosted HTTPS URL (Vercel is already configured for this repo) and a tested install path.
- [ ] One screenshot of the phone result, one of the lab/accuracy panel, one of the language switch.
- [ ] Team names, track and problem statement match the registration.
- [ ] AI credits: each shortlisted team gets USD 50 for the build. Log provider, model and cost; keep an offline fallback.
- [ ] No raw personal audio, personal photos, `.openhands/` or local media committed.
- [ ] Submit before 23:59 IST. Screenshot the confirmation page.

If the portal asks for a prototype video, record this sequence:

1. Open the installed app on Android.
2. Show the cylinder setup and the label OCR suggestion.
3. Upload the full clip → **100%**, with the "likely full" explanation.
4. Upload the 10% clip → **10%**, with the close-anchor two-state warning.
5. Show a full-height sweep → boundary percentage (use a safe metal bottle with water if you cannot use a cylinder).
6. Switch to Telugu and Hindi; show the voice selector.
7. Put the phone in airplane mode and reopen the app to show the cached shell.
8. End on the accuracy panel: "Provisional; two-state close anchors; not a certified gauge."

## 6. The Final: 30-hour plan and HackTracker

The Final is not a 30-hour coding sprint from zero. It is a 30-hour **build, test and evidence** sprint on a loaned phone. Plan it that way.

### Before you travel

- USB-C cable, laptop with `adb`, charger, power bank, phone stand, the same spoon, a safe metal bottle or thermos for a live sweep, and a printed runbook. The Final gives **one iQOO 16 per team**, so plan who holds and charges it.
- A local copy of the app and a backup demo video. Do not rely on venue Wi-Fi.
- Test `adb devices`, `adb reverse tcp:8000 tcp:8000`, and `http://localhost:8000` on an Android phone. `localhost` is a secure context for microphone access; a plain LAN IP is not.
- If the app is hosted, test the exact HTTPS URL on Android Chrome and install it to the home screen.
- Decide the track and problem statement now; they are fixed at registration.
- For Round 2, the hosted PWA is enough. For the Final, a thin TWA/WebView APK is the only upgrade worth considering: it matches the event's `adb install` story and may improve phone readiness. Test microphone/camera permissions and install it **before** the tracking window; do not start a native rewrite at the Final.

### HackTracker-safe behaviour

- Do not open Accessibility, Usage Access or Device Admin settings. Do not toggle USB debugging during the event. Do not install or uninstall packages you do not need. These can appear as tamper signals. Ask your mentor whether installing your own build APK or PWA counts as an "unexpected package"; if it does, install once at setup or use the hosted PWA, and never reinstall during the window.
- Do not root, unlock the bootloader, or use a third-party repair or ROM.
- Use **Office Kit / vivo PC Suite** for screen mirroring and keyboard input. The public guide says taps are counted well on standard Android views such as Office Kit; Chrome content is weaker.
- Keep the phone genuinely active. During a red-light idle check, a team with zero taps for 10 minutes can be flagged. Work on the phone, test on the phone, and demo on the phone.
- Use the camera and microphone for real tests; run the OCR and the acoustic detector repeatedly; record battery, heat, memory, CPU/GPU load, frame rate and performance. Do not invent activity.
- Use performance/Monster mode for inference and camera runs, but watch heat and battery. A crash or a thermal shutdown hurts more than a short burst helps.
- Commit throughout the window. The repo is locked at the freeze and compared with HackTracker. A commit history that starts before the Final and never changes during it is a credibility problem.

### Suggested 30-hour shape

| Block | Work | Evidence |
|---|---|---|
| 0–2 h | Set up the loaned phone, install the PWA, run the full/10% clips, calibrate on the phone. | Screenshots, commit. |
| 2–8 h | Add one final-window feature: a live level/spectrum view, a model card, or a demo mode that does not fake data. | Commit, phone test. |
| 8–12 h | Intermediate sweep on the safe bottle/cylinder; log weights or known fill; fix detector issues. | Lab rows, video. |
| 12–16 h | Camera OCR flow and offline test; language/voice test. | Video, screenshots. |
| 16–20 h | Performance pass: measure frame rate, memory, battery and heat; fix crashes; run the whole demo 5 times. | Logs, commit. |
| 20–24 h | Freeze features; record backup demo; rehearse the 3-minute pitch. | Backup video. |
| 24–28 h | Sleep in shifts; keep one person on the phone; final regression tests. | Test output. |
| 28–30 h | Freeze, tag the repo, submit. | Confirmation. |

## 7. Demo runbook (3 minutes)

**Pre-flight**

- Phone charged, PWA installed, calibration saved, clips on the phone, airplane-mode test done.
- Backup video on the laptop and on a second phone.
- Spoon and a safe metal bottle/thermos with water at a known level.
- Close every personal app and notification.

**Live sequence**

1. **0:00–0:25 — Hook.** "Every Indian household has guessed whether the cylinder will last the week. TakTak turns the phone into the gauge."
2. **0:25–0:55 — Full.** Upload the full clip; show **100%** and the "likely full, confirm by weight" message.
3. **0:55–1:25 — 10%.** Upload the 10% clip; show **10%** and read the warning: "close anchors, two-state match, not a measured percentage." This honesty is the point.
4. **1:25–2:00 — Live sweep.** Tap the safe bottle bottom-to-top; show the boundary percentage and the tap bars. If it fails, say so and switch to the backup clip; do not pretend.
5. **2:00–2:25 — AI and phone.** Scan the label with the camera; show the brand/size suggestion. Switch to Telugu, then Hindi. Show airplane mode and reopen.
6. **2:25–2:45 — Evidence.** Show the lab/accuracy panel and one line: "Provisional; two anchors; the next step is 12 weighed cylinders."
7. **2:45–3:00 — Ask.** "We are building the zero-hardware gas gauge for every phone. Pilot with us."

## 8. Three-minute pitch script

> **Problem.** India runs on LPG, but the gauge is a guess. People book early, or run out mid-cook. A smart gauge costs money and needs installation. The phone is already in the kitchen.
>
> **What we built.** TakTak taps the cylinder bottom-to-top with a spoon. The microphone hears which taps ring and which are damped by liquid. The detector finds the boundary, and a two-anchor calibration learns this phone, this spoon and this room. The camera reads the label; the app speaks English, Telugu and Hindi; everything stays on the phone.
>
> **Demo.** [Run the sequence. Show full, 10%, live sweep, OCR, language switch, offline.]
>
> **Why it is hard.** A tap is not a clean sensor. Ring time depends on the phone, the spoon, the room and the recording chain. We disable echo cancellation, noise suppression and auto gain on the live path. We refuse a reading when the taps are uniform, clipped or ambiguous. We show a two-state match rather than inventing a percentage when the anchors are close.
>
> **Evidence.** `node test.js` passes boundary recovery, false-answer control, clipping and top-down sweep tests. The app reports MAE, bias and a cluster-bootstrap interval from the lab log. Today the physical evidence is small: a sealed-full clip, a user-confirmed 10% clip and earlier ~30% takes. We call that calibration, not accuracy.
>
> **Business.** Start with households that already use a phone and a cylinder. Free core gauge; paid refill forecast and alerts; B2B dashboard for distributors and restaurants. Zero hardware, near-zero marginal cost, distribution through LPG communities and housing societies.
>
> **Ask.** A pilot with 50 households and 12 weighed cylinders. That is the dataset that turns a promising prototype into a product.

## 9. Judge Q&A

**"Is it accurate?"**
Not yet certified. We have two close anchors and a provisional mode. The honest claim is a two-state match for the sealed-full and confirmed-10% cases, plus a boundary estimate from a full-height sweep. The next step is 12 independent weighed cylinders, two in each fill band, with a held-out check and an MAE confidence interval at or below 10 percentage points.

**"Why is 10% definitely 10%?"**
The owner labelled the clip 10%; it is not an independent scale measurement. We say that in the UI and README. We do not turn that label into an accuracy claim.

**"Where is the AI?"**
The label reader is Tesseract's LSTM OCR running in the browser on the phone. The acoustic side is a calibrated statistical classifier: FFT features, a shuffled-order significance test, and per-phone anchor calibration. We are not claiming an LLM. The next version can add a small on-device CNN trained on the weighed dataset.

**"Why not a smart cap or a scale?"**
Those are good products. TakTak is the zero-hardware complement: no installation, no battery, no extra device. It is not a safety device and does not detect leaks.

**"What about different phones, spoons and rooms?"**
That is why calibration exists. The live path disables browser audio processing; the app refuses clipped, uniform or ambiguous takes; and the lab log records the phone, cylinder and weight so the model can be checked across conditions.

**"What is the business model?"**
Free core gauge; subscription for forecast/alerts; B2B dashboard for distributors and commercial kitchens; white-label for gas companies. The first pilot is 50 households and 12 weighed cylinders.

**"What did you build during the Final?"**
Show the commit log and the phone test log. Be specific: the live sweep view, the crash fixes, the OCR flow, the performance pass. Do not claim the pre-event prototype was built in the 30 hours.

**"Did you tamper with HackTracker?"**
No. We did not open the gated settings, toggle ADB, root the phone, or install unnecessary packages. The record should show normal build and test activity.

## 10. Evidence table for the submission

| Claim | Evidence | Where |
|---|---|---|
| Full clip → 100% | App result and confidence text | `Sunday, 11h26m am.m4a`, `recordings-manifest-live.csv` |
| 10% clip → 10% | App result, close-anchor warning | `Sunday, 11h28m am.m4a`, `recordings-manifest-live.csv`, README |
| Unknown/uniform clips are refused | `simbad` and the `taktak_10` audit | `test.js`, `recordings-audit.js` |
| Detector recovers a boundary | Synthetic boundary tests | `node test.js` |
| Calibration is per phone | Two-anchor flow, close-anchor test | `core.js`, `index.html`, `test.js` |
| Trilingual UI | 220 keys, 40 static chunks, 0 problems | `node test.js`, `i18n.js` |
| Offline shell | Service-worker cache, airplane-mode reload | `sw.js`, browser test |
| Privacy | Audio/photo processed locally; OCR model download only | `index.html`, README |
| Phone readiness | Installed PWA on Android; HTTPS or `adb reverse` | Screenshot/video |
| Limits | Two-state close anchors; small calibration set; not safety device | README, UI copy |

## 11. Business slide (one slide)

- **User:** urban and semi-urban LPG households; restaurants and small commercial kitchens; distributors.
- **Pain:** booking too early wastes time; booking too late means an empty cylinder; a smart gauge costs money and needs installation.
- **Product:** phone-only acoustic gauge; label OCR; refill forecast; three languages; offline.
- **Model:** free core; paid forecast/alerts; B2B dashboard/API; white-label.
- **Go-to-market:** housing societies, LPG delivery communities, appliance/service partners.
- **Proof needed:** 12 weighed cylinders, 50-household pilot, MAE ≤10 pp, crash-free Android build.
- **Moat:** a calibrated acoustic dataset across cylinders, phones and languages; on-device privacy.
- **Risks:** accuracy across cylinder types, phone microphones, safety claims, distribution. Mitigation: calibration, refusals, clear "estimate, not safety device" language, partners.

Do not quote a market-size number you cannot source. If you use one, cite the latest PPAC or oil-marketing-company figure and the year.

## 12. Copy-paste submission text

Use the track and problem statement from your registration; the wording below is a starting point, not a replacement for the portal fields.

**Project name:** TakTak

**Tagline:** The zero-hardware gas gauge that listens to your cylinder.

**Track:** Smart Living (or your registered track).

**Problem:** Indian households guess when an LPG cylinder will run out. Booking too early wastes time; booking too late means an empty cylinder. A smart gauge costs money and needs installation.

**Solution:** Tap the cylinder bottom-to-top with a spoon. TakTak uses the phone microphone to find the liquid boundary, a two-anchor calibration for sealed-full and near-empty cases, camera OCR for the label, and a refill forecast. The interface is English, Telugu and Hindi; audio and photos stay on the phone.

**What works today:** Full clip → 100%; the supplied user-confirmed 10% clip → 10% as an explicit **reference match** on a fresh install (and as a calibrated two-state match after saving anchors); a full-height sweep → boundary estimate; label OCR suggestion; live voice guidance; offline shell; lab log and CSV export; test suite.

**What is new:** A phone-only acoustic gauge with per-phone calibration, honest refusals, on-device OCR and a trilingual interface, built as an installable offline PWA.

**Evidence:** `node test.js`, `accuracy-test.js`, `train-ai-test.js`; `recordings-manifest-live.csv`; the lab log; the screenshots and video.

**Limitations:** The calibration set is small; the 10% label is owner-confirmed, not weighed; the close-anchor path is a two-state match, not an interpolated percentage; the app is not a certified gauge and does not detect leaks.

**Links:** repository, hosted HTTPS URL, demo video, screenshots.

## 13. What not to do

- Do not add a fake "AI" claim or a hardcoded demo percentage.
- Do not hide the close-anchor limitation; judges reward calibrated honesty.
- Do not commit the raw recordings, personal photos, `.openhands/` or local media.
- Do not tamper with HackTracker, the loaned phone or its security settings.
- Do not carry in a finished product and call it a 30-hour build.
- Do not rely on venue Wi-Fi for the demo.
- Do not miss the Round 2 deadline tonight.
