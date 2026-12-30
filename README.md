# Chord Explorer

[![CI](https://github.com/jasonfredriksson/chord-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/jasonfredriksson/chord-explorer/actions/workflows/ci.yml)

Interactive music theory app built around the circle of fifths. Pick a key,
switch among seven modes, toggle 7th chords, hear the diatonic chords with
Tone.js, and build a progression from the cards. Highlighted cards suggest the
natural next chord, and classic presets load in the current key.

Live demo: [https://chord-explorer.jasonautomates.com](https://chord-explorer.jasonautomates.com)

The repository default branch is `master`. Merges to `master` deploy through
`.github/workflows/deploy.yml`.

## Screenshots

![C Major (Ionian) with the circle of fifths, mode picker, and diatonic chord cards](docs/screenshots/home.png)

![Pop preset loaded as C–G–Am–F, with next-chord highlights on the cards](docs/screenshots/progression.png)

![C Dorian cards and a Funk preset, with the 7th-chord toggle available](docs/screenshots/dorian.png)

![C Major seventh chords after enabling the 7th chords toggle](docs/screenshots/sevenths.png)

## Features

- Circle of fifths navigator
- Seven musical modes
- 7th chord toggle
- Diatonic chord cards
- Progression builder
- Smart next-chord hints
- Presets per key

## Run

```
npm install
npm run dev
```

## Use

- Click a wedge on the circle to pick a key. Outer wedges are major; inner
  wedges are the relative minor. Choosing a wedge also sets the mode to
  Major (Ionian) or Minor (Aeolian).
- Choose Major (Ionian), Dorian, Phrygian, Lydian, Mixolydian, Minor (Aeolian),
  or Locrian. Mode buttons keep the current tonic and rewrite the chord cards.
- Enable **7th chords** to show seventh chords on the cards. The toggle also
  rewrites chords already in the progression.
- Use Tab to reach the circle, then arrow keys to move between wedges. Enter or
  Space selects the focused key.
- Click a chord card to hear it and add it to the progression. Highlighted cards
  are the natural next chords.
- Load a preset, drag chips to reorder, or use Play to audition the progression.
  Stop, Clear, loading a preset, or editing the progression cancels chords that
  have not sounded yet.
- Pop, 50s, and Jazz load in Major (Ionian). Andalusian loads in Minor
  (Aeolian). Funk (i–IV, Dorian) loads in Dorian.
- The tempo slider runs from 50 to 180 BPM and starts at 90.
- Click a progression chip to remove it. Drag chips to reorder, or focus a chip
  and use the Left and Right arrow keys. Touch-drag also reorders on phones.

## Testing

```
npm run test:unit          # Vitest coverage of theory, audio timing, build info, and README
npm run test:python        # Unit tests for the live-build checker
npx playwright install chromium
npm run test:e2e           # Playwright POM suite with playwright-self-healing
```

Unit tests live in `src/*.test.js`. Python tests live in `scripts/`. End-to-end
specs live under `e2e/` and follow a page-object model: interactive controls use
`healablePage`, and read-only assertion targets use plain Playwright locators.

## Deployment

Pushes to `master` build the app and publish `dist/` with Wrangler. The deploy
workflow needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository
secrets. It can also be started manually with **workflow_dispatch**.

Each production build writes `version.json` and stamps the git commit into the
page. After a deploy, confirm the live site matches that commit:

```
python3 scripts/check_live_build.py \
  --url https://chord-explorer.jasonautomates.com \
  --expected-commit "$(git rev-parse origin/master)"
```

The same checker can inspect a local production build:

```
npm run build
python3 scripts/check_live_build.py --file dist/version.json --expected-commit "$(git rev-parse HEAD)"
```

The footer **Build** id is the short commit of the running app.

## Social metadata

The page publishes Open Graph title, description, URL, and image tags so link previews show the Chord Explorer screenshot. Chord palette buttons include the roman numeral, chord name, notes, and function in their accessible name.

## Accessibility
Each chord card's accessible name begins with the visible roman numeral, chord name, notes, and harmonic function (WCAG 2.5.3). Run the Playwright test e2e/tests/chord-accessible-names.spec.ts to check this.
