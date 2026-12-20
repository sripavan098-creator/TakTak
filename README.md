# TakTak: know your gas before it runs out

Tap an LPG cylinder with a spoon from bottom to top. The phone listens, measures how long each tap rings, and finds the point where the sound changes from dull (liquid) to ringing (gas space). That point is the gas level. If the change is unclear, the app refuses to answer instead of guessing.

## Run
Open `index.html` through any HTTPS host (GitHub Pages works) on an Android phone in Chrome. Allow the microphone. On an HTTP or file page the microphone is blocked.

## What works
- Live recording, video recording, and audio/video upload
- Tap detection, FFT features (pitch, ring time), liquid-line detector with refusal logic
- Cylinder setup (company, size, photos kept on the phone), history and refill forecast, voice guidance in English, Telugu, Hindi
- Lab log: compare the reading with the cylinder weight and export CSV

## What is NOT proven yet
- `node test.js` checks the code on synthetic taps only. It does not prove the physics on real cylinders.
- Accuracy on real cylinders: see `lab-results.csv` / the demo video once recorded.
- Brand and size reading from a photo with AI is planned; today the user picks them.

## Prior art
Estimating the level in a propane tank from tap sound was proposed in US20130263657A1 (2013). TakTak differs by tapping at several heights to locate the liquid line, running on a phone, and refusing when unsure.

## Files
`index.html` app, `core.js` detector, `test.js` code tests.
