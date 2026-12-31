# Agri Wisdom development and release pipeline

## Source of truth

- The GitHub repository `moniruzjaman/diagnosis_game` is the canonical source.
- All implementation changes enter through a dedicated branch and pull request.
- Production is never edited directly. Vercel preview deployments are used to verify pull-request changes before merge.
- AI builders and coding assistants may propose isolated changes, but their output is not authoritative until reviewed and committed to GitHub.

## Responsibilities

| System | Responsibility |
| --- | --- |
| GitHub | Source code, issues, pull requests, approvals and release history |
| ChatGPT | Architecture review, implementation planning, regression analysis and release coordination |
| Emergent or other builders | Optional isolated prototypes and UI experiments; no direct production overwrite |
| GitHub Actions | Repeatable tests, builds and dependency security audit |
| Vercel | Preview deployment for review; production only after approved merge |

## Required pull-request evidence

Every feature or maintenance PR should include:

1. The user-visible change and reason for it.
2. Files and data contracts affected.
3. Compatibility and migration risks, including local-storage changes.
4. Tests added or updated and their results.
5. A preview URL and the exact commit SHA tested.
6. Any remaining warnings, security advisories or manual checks.

## Required CI gates

The CI workflow must keep these checks blocking:

- `npm ci` from the committed lockfile.
- TypeScript type-check (`npm run lint`).
- Journey migration and progression regression tests.
- Production build and game catalogue validation.
- PWA manifest, icons, service worker and offline checks.
- Field simulator control regression checks.
- GitHub Pages base-path build and PWA checks.
- Game-Anything gameplay smoke checks.
- AI endpoint validation.
- `npm audit` with no suppression of advisories.

Run the equivalent local release sequence with `npm run test:release`.

## Release policy

- A green preview must correspond to the latest PR head SHA.
- Review the actual mobile and desktop experience, including the four core journey stages and all registered games.
- Verify progress migration, reset, replay and arcade/core tracking separation.
- Merge only after required checks pass and the PR diff is reviewed.
- Do not bypass a security audit by skipping the check, lowering its severity threshold, or hiding findings.
- Keep production unchanged while a preview or required check is failing.

## Dependency hygiene

Dependabot checks npm packages and GitHub Actions weekly. Dependency updates must retain the committed lockfile and pass the same CI gates. Review major updates separately; do not apply force upgrades that downgrade or replace framework/runtime packages without compatibility testing.

## Cost and privacy guardrails

Use free services, existing free tiers and repository-hosted automation. Do not add paid APIs, paid asset pipelines, or new billing dependencies. Never put credentials, private farmer data or personal information in source control, build logs or AI prompts.
