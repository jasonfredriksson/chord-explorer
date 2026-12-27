# Chord Explorer

[![CI](https://github.com/jasonfredriksson/chord-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/jasonfredriksson/chord-explorer/actions/workflows/ci.yml)

Interactive music theory app: circle of fifths, diatonic chords per key, and a
progression builder with audio playback (Tone.js).

Live demo: [https://chord-explorer.jasonautomates.com](https://chord-explorer.jasonautomates.com)

The repository default branch is `master`. Merges to `master` deploy through
`.github/workflows/deploy.yml`.

## Run

```
npm install
npm run dev
```

## Use

- Click any wedge on the circle to pick a key (outer = major, inner = minor).
- Use Tab to reach the circle, then arrow keys to move between wedges. Enter or
  Space selects the focused key.
- Click chord cards to hear them and add them to your progression.
- Highlighted cards are the natural next chords after the last one you added.
- Presets load classic progressions in the current key.
- Click a progression chip to remove it. Drag chips to reorder, or focus a chip
  and use the Left and Right arrow keys. Touch-drag also reorders on phones.
- Play auditions the progression. Stop, Clear, loading a preset, or editing the
  progression cancels any chords that have not sounded yet.

## Testing

```
npm run test:unit          # Vitest coverage of theory, audio timing, and build info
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
