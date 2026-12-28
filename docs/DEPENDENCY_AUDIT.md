# Dependency audit

Static import/reference audit of the public repository at the December 2026 release-preparation review.

## Direct dependencies with no source/config import found

| Package | Finding | Recommended action |
|---|---|---|
| `@supabase/ssr` | No import in `src/`, `api/` or build scripts. The app uses `@supabase/supabase-js` for its optional sync integration. | Remove after regenerating `package-lock.json`. |
| `smarty` | No import or runtime reference found outside the dependency manifest/lockfile. | Remove after regenerating the lockfile. |
| `autoprefixer` | No import or PostCSS config reference found. The app uses Tailwind CSS 4 through `@tailwindcss/vite`. | Remove after confirming the production build without it and regenerating the lockfile. |
| `vite` in `dependencies` | Vite is already declared in `devDependencies`; this is a duplicate direct declaration. | Keep one devDependency entry and regenerate the lockfile. |

These packages have **not** been removed in this change because the environment used for this repository review cannot run npm against the repository or regenerate a trustworthy lockfile. Do not hand-edit `package-lock.json`; use `npm uninstall --package-lock-only` or `npm install --package-lock-only` in a network-enabled checkout, then run `npm ci` and the full release checks.

## Dependencies with an observed purpose

- `@supabase/supabase-js`: optional game progress/review integration.
- `@vercel/node`: Vercel API handler types/runtime integration.
- `@vercel/analytics`, `@vercel/speed-insights`: imported by `src/main.tsx`.
- `@tailwindcss/vite`, `tailwindcss`: Tailwind CSS 4 build integration.
- `canvas`: local build-time generation of app icons and OG/social images.
- `three`, `@types/three`: lazy-loaded 3D learning games and types.
- `canvas-confetti`, `@types/canvas-confetti`: 3D game completion effects.
- `motion`: app and game transitions.
- `lucide-react`: interface icons.
- `react`, `react-dom`: application runtime.
- `tsx`: TypeScript test/helper script runner.

## Bundle and repository weight

- Repository source tree: approximately 4.19 MiB across 235 tracked files at the start of this review.
- `public/symptom-photos/`: approximately 1.48 MiB. These are real handbook learning examples; keep them, lazy-load them, and do not precache the full set during PWA installation.
- `og-assets/`: approximately 1.46 MiB. Encoded source artwork and Bengali fonts are used by the reproducible OG-image build. They are build inputs, not app runtime dependencies.
- `src/App.tsx`: approximately 205 KiB. This is the main maintainability/performance refactor candidate. The Wizard and all 3D games are already lazy-loaded; continue extracting route/game modules behind lazy boundaries rather than deleting learning features.
- `public/smart_farmer_game_v3.html` and the Rice Field Scout HTML simulator are standalone learning experiences; retain them unless a replacement is tested.

## Removed as non-runtime repository artifacts

- `.mcp.json`: local MCP server setup, including project-specific connector configuration; not required to build or run the app.
- `output.txt`: an old Node.js heap-out-of-memory crash log.
- `create_ga.py`: empty file.
- `metadata.json`: legacy project-generator metadata, not referenced by the app/build.
- `scripts/generate-og-images.mjs`: legacy generator not called by the current build pipeline; it uses host-specific system font paths. The active pipeline is `decode-og-assets.mjs` + `build-brand-assets.mjs` + `build-route-meta.mjs`.

No learning photos, game modules, scientific reference sets, or runtime features were removed.
