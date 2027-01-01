# Pitch

Ear training for your phone: notes, intervals, chords, frequencies, chord progressions and rhythm in five classes that get harder. A daily mix of five rounds takes about ten minutes. Every class has twelve steps and an exam. It opens when you pass the exam of the one before.

Open https://nilsgerritzmann.github.io/pitch/ and add it to your home screen. It works offline, is free and needs no account. Progress stays on the device.

## Development

Plain HTML, CSS and JavaScript in `docs/`, no framework. GitHub Pages serves that folder.

- Run locally: `python3 -m http.server -d docs`
- After every change run `python3 build.py`. It rewrites `docs/sw.js` with a new version, otherwise installed apps keep the old files.
- `tools/` holds the page that mixed the two music loops and `icon.py`, which draws the app icon.

## Credits

- Piano: [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, CC BY 3.0, shortened
- Bass and guitar: [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments), CC BY 3.0, mixed into the loops
- Drums: [Sonic Pi](https://sonic-pi.net) samples, CC0
- Font: Geist, SIL Open Font License (`docs/fonts/LICENSE.txt`)
- Icons: [Lucide](https://lucide.dev), ISC
- Effects are written for this app and inspired by [React Bits](https://reactbits.dev)
