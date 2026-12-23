# Agri Wisdom Game Hub — Product and Extension Architecture

## User-facing structure
The free browser-first hub keeps every game discoverable without a sign-in wall:
1. Learning path and continue/replay recommendation (never locks other games).
2. Core simulations: Rice Field Scout, Rice Doctor Simulation, Smart Farmer 3.0.
3. 3D field experiences: Field Snake 3D, Disease Triangle 3D, Broken Parts Match 3D.
4. Quick practice: Field Hunt, Symptom–Cause Match, Crop Quickfire, IPM Sorter.
5. Local progress: completed stages, scores, best scores and achievements; not professional certification.

## Registry contract
src/game-catalog.ts is the single source of truth for stable IDs, bilingual names, category, route, summaries, duration and skill tags. Every future game gets a permanent kebab-case ID, category, bilingual metadata, learning objective, duration, skill tags, launch mode, lazy-loaded code, shared back/loading/error/progress/share/accessibility shell, direct share route when appropriate, and a smoke test. Keep the three shelves distinct; do not mix all mini-games into an unstructured tile wall.

## Browser-native learning tools
- Read aloud uses window.speechSynthesis and SpeechSynthesisUtterance; prefer an installed voice matching bn-BD or en-US. No server audio generation.
- Built-in content is Bangla and English; document.lang follows the selected language.
- Other languages use browser page translation (Chrome Translate menu). A normal website cannot reliably force browser UI translation to open; do not proxy learner text through paid translation APIs.
- Preserve selectable text, semantic headings, labels, keyboard focus, reduced motion and visible controls. TTS remains optional and stops on navigation.

## WebMCP
When document.modelContext.registerTool is available, expose agri_wisdom_list_games, agri_wisdom_launch_game, agri_wisdom_set_language, agri_wisdom_set_read_aloud and agri_wisdom_get_learning_tools. Feature-detect support, validate inputs, register on mount and unregister through AbortSignal. The hub remains fully usable without WebMCP.

## Free-first operating contract (non-negotiable)

- Hosting: use the existing Vercel Hobby/free deployment or GitHub Pages; do not enable paid compute, bandwidth, image optimisation, analytics or add-ons.
- Data: play and progress must work without Supabase. Keep scores, achievements and journey state in browser localStorage/IndexedDB. Supabase may only be an optional free-tier sync target while within its published free quota; never make it a runtime dependency.
- Speech and translation: browser/OS SpeechSynthesis and the browser's built-in page Translate only. No hosted TTS, translation API or audio generation.
- 3D: build environments and props procedurally with existing Three.js, CSS and SVG assets. Do not call paid model/image/3D generators or add paid asset subscriptions.
- AI: built-in curated hints are the default. No paid inference API, API-key requirement or metered AI request in the learner flow.
- Analytics: optional privacy-minimised free analytics only; gameplay must work when analytics is blocked. No user-level tracking or advertising.
- Dependencies: prefer existing packages and native browser APIs; do not add a dependency that requires a paid account or service.
- Add a free-tier budget review before enabling any external integration. If a free quota is exhausted, degrade gracefully to local-only mode instead of prompting the user to pay.

## Roadmap
Phase 1: registry, categories, browser TTS, bilingual metadata, WebMCP and local progress.
Phase 2: search/filter by category and skill, duration labels, new/played/best-score status and recommendations.
Phase 3: reusable guide character and 3D field environment kits made with procedural Three.js geometry, CSS and SVG; no paid asset generation.
Phase 4: opt-in progress export/import; anonymous by default.
Phase 5: content governance: every agricultural scenario carries source references, crop/season/location scope, review date and educational-not-diagnostic disclaimer.

## 3D art direction
Use a restrained Bangladesh paddy-field world with readable paths, crop props, irrigation channels, field bunds and diagnostic clue markers. Prioritize gameplay readability and mobile GPU budgets over decorative density. Build purposeful gameplay rooms, not static galleries. Meshy/Blender work is a separate approval-gated pipeline; this code change does not trigger paid asset generation.
