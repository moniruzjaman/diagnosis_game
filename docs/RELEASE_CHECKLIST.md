# GitHub release checklist

This repository is a browser application, not an npm library. Keep `package.json` marked `private` so a release cannot accidentally publish it to npm. Publish tagged source releases through GitHub Releases.

## Before creating a tag

- [ ] Confirm the default branch is green and the pull request is merged.
- [ ] Run `npm ci`, `npm run lint`, `npm run test:catalog`, `npm run test:game`, `npm run test:controls`, `npm run test:pwa`, and `npm run build`.
- [ ] Confirm the GitHub Pages base-path build succeeds with `GITHUB_PAGES=true`.
- [ ] Confirm all 11 direct game routes have unique canonical URLs, OG/Twitter metadata and existing 1200×630 image files.
- [ ] Test result sharing on Android and desktop: native share sheet, clipboard fallback, direct route and score text.
- [ ] Test the complete four-stage path: Field Scout → Crop Doctor Wizard → Rice Doctor Simulation → Smart Farmer. Confirm every game remains independently accessible.
- [ ] Test Field Hunt pointer/touch dragging and keyboard alternatives on a real mobile browser.
- [ ] Verify install, offline shell, update flow and return-to-app behaviour.
- [ ] Check the production deployment and refresh social-platform caches for routes whose previews changed.
- [ ] Review `npm audit`, environment variables and the repository for accidentally committed secrets.

## Release contents

- Update `CHANGELOG.md` and the application version when the release scope is final.
- Use a semantic Git tag such as `v1.1.0`; create the GitHub Release from the matching tag.
- Include the source archive and a short description of the 11 learning experiences, supported routes, PWA limitations and optional integrations.
- Keep MIT source licensing distinct from third-party handbook photographs. The handbook-derived symptom photos are identified in the README and have CC BY-NC 4.0 terms; do not describe those images as MIT-licensed or imply commercial reuse rights.
- State clearly that the app is an educational practice tool, not a field diagnosis or pesticide prescription.

## Current release caveats

- Crop Doctor Wizard progress is stored locally. The deployed Supabase sync schema currently accepts only `scout`, `doctor` and `farmer`; migrate and deploy that schema/function before claiming cross-device Wizard progress sync.
- Per-game OG images are static game previews. Shared result text carries the score and direct route; only the Rice Doctor currently creates a personalised result-card image.
- External social platforms cache link previews independently. A successful site build does not force their caches to refresh.
