# Chord Explorer

[![CI](https://github.com/jasonfredriksson/chord-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/jasonfredriksson/chord-explorer/actions/workflows/ci.yml)

Interactive music theory app: circle of fifths, diatonic chords per key, and a
progression builder with audio playback (Tone.js).

## Run

```
npm install
npm run dev
```

## Use

- Click any wedge on the circle to pick a key (outer = major, inner = minor).
- Click chord cards to hear them and add them to your progression.
- Highlighted cards are the natural next chords after the last one you added.
- Presets load classic progressions in the current key.

## Testing

```
npm run test:unit          # Vitest coverage of the music theory engine
npx playwright install chromium
npm run test:e2e           # Playwright POM suite with playwright-self-healing
```

Unit tests live in `src/theory.test.js`. End-to-end specs live under `e2e/` and
follow a page-object model: interactive controls use `healablePage`, and
read-only assertion targets use plain Playwright locators.
