# CI failure-mode fixtures

The machine-readable cases in `tests/fixtures/ci-failure-modes.json` define known-bad changes and the expected regression signal. They are a dry-run catalogue: no deliberately broken source is committed to the working game.

The GitHub Actions workflow retains the real `npm run test:game` output when that check fails. A real captured log must be attached to the failed workflow run; this catalogue is not represented as a captured failure log.

Run the suite with:

```sh
npm ci
npm run test:game
npm run build
```

The fixture cases cover source/public drift, missing cases or progression mappings, incomplete stage content, sheath-rot/sheath-blight confusion, JavaScript syntax, timer cleanup, and final-stage termination.
