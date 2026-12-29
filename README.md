<div align="center">
  <a href="https://moniruzjaman.github.io/diagnosis_game/">
    <img src="https://diagnosis-game.vercel.app/og/og-hub-v9.jpg" alt="Agri Wisdom — Bangla-first agricultural learning game hub" width="100%" />
  </a>
  <h1>Agri Wisdom — Agricultural Learning Game Hub</h1>
  <p><strong>কৃষি শিখুন, খেলতে খেলতে।</strong></p>
  <p>Free, Bangla-first field-learning games for crop observation, diagnosis, IPM and farm decisions.</p>
  <p><a href="https://moniruzjaman.github.io/diagnosis_game/"><strong>Play on GitHub Pages</strong></a> · <a href="https://diagnosis-game.vercel.app/">Vercel edition</a> · <a href="https://github.com/moniruzjaman/diagnosis_game/issues">Report an issue</a></p>
  <p><a href="https://github.com/moniruzjaman/diagnosis_game/actions/workflows/deploy-pages.yml"><img alt="GitHub Pages deployment" src="https://github.com/moniruzjaman/diagnosis_game/actions/workflows/deploy-pages.yml/badge.svg?branch=main" /></a> <a href="https://github.com/moniruzjaman/diagnosis_game/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/moniruzjaman/diagnosis_game/actions/workflows/ci.yml/badge.svg?branch=main" /></a> <img alt="Version 1.0.0" src="https://img.shields.io/badge/release-1.0.0-16794b" /> <img alt="MIT source license" src="https://img.shields.io/badge/source%20license-MIT-blue" /></p>
</div>

---

## About

**Agri Wisdom** is a free-first, installable Progressive Web App (PWA) for practical agricultural learning. It turns field observation and crop-management concepts into interactive games and simulations that work on phones and desktop browsers.

Learners can practise how to:
- Observe crop symptoms and collect field evidence.
- Compare possible disease, pest and nutrient-related causes.
- Assess damage and interpret field conditions.
- Think through integrated pest management (IPM) options.
- Make crop and farm-management decisions.
- Review learning scores, achievements and demonstrated skills.

The hub is designed for farmers, students, agricultural trainers and extension learning. It is an educational simulator—not a field diagnostic service, pesticide prescription or substitute for local technical advice.

## Play

**GitHub Pages release:** [https://moniruzjaman.github.io/diagnosis_game/](https://moniruzjaman.github.io/diagnosis_game/)

**Vercel edition:** [https://diagnosis-game.vercel.app/](https://diagnosis-game.vercel.app/)

The GitHub Pages build is the public static PWA release. The Vercel edition is maintained as the companion deployment for serverless/API capabilities. Both are built from the same repository; the Pages workflow publishes the `main` branch automatically after successful checks.

The hub brings together four core learning simulations, four quick-play arcade activities and three 3D mini-games — 11 directly routable experiences. The game catalogue is open-ended; the project does not depend on a fixed advertised game count.

### Main learning experiences

| Experience | Route | Learning focus |
|---|---|---|
| ধানের ডাক্তার সিমুলেশন | [`/games/dhaner-daktar`](https://diagnosis-game.vercel.app/games/dhaner-daktar) | Evidence-led rice diagnosis and the observe–diagnose–measure–think–act workflow |
| স্মার্ট কৃষক ৩.০ | [`/games/smart-farmer`](https://diagnosis-game.vercel.app/games/smart-farmer) | Scenario-based crop, pest and farm-management decisions |
| ধানের মাঠ গোয়েন্দা | [`/games/rice-diagnosis`](https://diagnosis-game.vercel.app/games/rice-diagnosis) | Visual recognition of rice symptoms and pests |
| ফসল ডাক্তার উইজার্ড | [`/games/crop-doctor-wizard`](https://diagnosis-game.vercel.app/games/crop-doctor-wizard) | Multi-crop differential diagnosis from field notes (symptom, part, distribution, likely cause) adapted from the CABI Plantwise Diagnostic Field Guide |

### 3D learning games

| Game | Route | Learning focus |
|---|---|---|
| ফিল্ড স্নেক ৩ডি | [`/games/field-snake-3d`](https://diagnosis-game.vercel.app/games/field-snake-3d) | Navigate a paddy grid, collect healthy inputs and avoid disease sources |
| রোগের ত্রিভুজ ৩ডি | [`/games/disease-triangle`](https://diagnosis-game.vercel.app/games/disease-triangle) | Explore host, pathogen and environment relationships |
| ভাঙা অংশ মেলান ৩ডি | [`/games/broken-parts-3d`](https://diagnosis-game.vercel.app/games/broken-parts-3d) | Recognise and match parts of agricultural implements |

### Quick-play arcade

The Home screen offers four short activities: Crop Quickfire, Symptom–Cause Match, Field Hunt and IPM Sorter. These are designed for focused practice and quick replay.

The arcade games are **visual-first**: real symptom photographs from the appendix-5 handbook of the Bangla field guide (see below) are used wherever a genuine field photo of the concept exists — photo-diagnosis rounds in Crop Quickfire, real photo cards plus a jigsaw reassembly bonus in Symptom–Cause Match, and real cause-group examples in the Crop Doctor Wizard's case feedback. Rice-specific symptoms and abstract concepts (ETL, IPM practices) that have no photo in the handbook stay with hand-drawn schematic SVG illustrations, so no visual ever misrepresents its content.

## Navigation and PWA installation

The header uses a single transparent Home control. The Home drawer contains all game routes, companion applications, profile, share, language, sound, read-aloud, encyclopedia and install controls. On supported browsers, the drawer invokes the native install prompt; otherwise, use the browser's Install app / Add to Home screen command.

The installed PWA launches at the Home hub and includes quick-launch shortcuts for Field Scout, Crop Doctor Wizard and Rice Doctor. The same relative manifest, service-worker scope and asset paths are used by Vercel and GitHub Pages.

## Companion agriculture apps

The Game Hub also links to the wider learning and field-support ecosystem, with each card showing the companion app's own Open Graph preview artwork:

| Companion app | Live URL | Focus |
|---|---|---|
| Diagnostic Field Guide | https://moniruzjaman.github.io/diagnostic-field-guide/ | Bangla CABI Plantwise handbook, symptom atlas and offline field workbench |
| Plant Detective (CABI) | https://cabi-diagnosis.vercel.app/ | Guided crop diagnosis, learning games and IPM practice |
| PesticideNext (AgriChem) | https://agrichem-guide.vercel.app/?from=share | DAE product reference, MoA rotation, label-dose calculations and PPE |
| Author portfolio | https://moniruzjaman.github.io/portfolio/ (preview: `portrait.jpg`) | Agricultural innovation, open-source projects and publications |

These are independent apps and retain their own hosting, data and privacy boundaries; opening a card launches the app in a new tab.

## Learning path

The recommended four-stage path is **Field Scout → Crop Doctor Wizard → Rice Doctor Simulation → Smart Farmer**. It moves from observing field evidence, through multi-crop differential diagnosis, into a deeper rice-specific CABI workflow, and finally season-long management decisions. All games remain open and replayable; the recommended order never locks content. Progress is stored locally in the browser. The Wizard stage is currently local-only and is not included in the optional shared Supabase progress sync until that service schema is migrated.

## Features

- **Bangla-first interface:** Agricultural learning content is presented in Bangla with English terminology where useful.
- **Evidence-led practice:** Collect and review field observations before choosing likely causes.
- **Differential learning:** Practise distinguishing similar-looking symptoms and mixed-field problems.
- **IPM-oriented decisions:** Emphasises monitoring, prevention and appropriate management choices rather than automatic spraying.
- **Read aloud:** Uses browser/device speech synthesis where supported; no paid text-to-speech service is required.
- **Sound and interaction:** Optional sound feedback and responsive touch, keyboard and pointer controls.
- **Skills and achievements:** Review scores and in-game skill indicators. These are learning feedback, not professional certification.
- **Shareable results:** Share a score summary and direct game link. Each direct game route has its own static Open Graph preview image; the shared URL lets messaging platforms fetch that preview. Rice Doctor also provides a generated result-card image. Result previews are not personalised per player.
- **Installable PWA:** Install on supported devices and return to the app from the home screen.
- **Offline-friendly:** The service worker caches the application shell and supported local assets after the app has been loaded online. External services and online-only features still need connectivity.
- **Local-first progress:** Core learner progress is stored in the browser; an account is not required to start playing.
- **Optional AI endpoints:** Built-in learning hints work without an AI key. Optional server-side AI endpoints remain disabled unless their environment variables are configured.
- **Free-first implementation:** Uses browser-native capabilities, local assets, procedural game graphics and existing free hosting allowances. No paid image, voice or 3D-generation service is required.

## Social sharing and Open Graph previews

The hub and supported game routes have route-specific Open Graph and Twitter metadata for link previews in messaging and social platforms.

The latest hub artwork is generated during the production build as:
- `/og/og-hub-v9.jpg` — 1200 × 630 hub preview.
- `/social/agri-wisdom-landscape-1280x720.jpg` — landscape post.
- `/social/agri-wisdom-square-1080x1080.jpg` — square post.
- `/social/agri-wisdom-portrait-1080x1350.jpg` — portrait post.
- `/social/agri-wisdom-story-1080x1920.jpg` — story / status artwork.

The hub artwork combines previews from the game's learning categories without hard-coding a total game count. Route-specific preview metadata is generated by `scripts/build-route-meta.mjs`; social assets are built locally from repository assets by `scripts/build-brand-assets.mjs`.

If a social platform continues to show an older preview, refresh its cached URL using that platform's sharing/debugging tool.

## Technology

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4
- Motion for interface transitions
- Three.js for the 3D learning games
- Lucide icons
- Hand-drawn schematic SVG symptom illustrations (`src/arcade/symptom-art.tsx`)
- 108 real field-symptom photographs from the appendix-5 visual handbook (`public/symptom-photos/`, manifest in `src/arcade/symptom-photos.ts`) — © CAB International 2015 / Plantwise via the Bangla field-guide adaptation, **CC BY-NC 4.0**; each photo carries its book page for citation and is runtime-cached (not install-precached) to keep first install light
- Browser SpeechSynthesis for supported read-aloud
- Service Worker and Web App Manifest for PWA installation and caching
- Optional Supabase-backed game synchronisation when configured
- Vercel for hosting and serverless API routes

## Run locally

**Requirements:** Node.js 22 or later and npm.

```bash
git clone https://github.com/moniruzjaman/diagnosis_game.git
cd diagnosis_game
npm install
npm run dev
```

Open the local URL printed by Vite (configured development port: `3000`).

### Production build

```bash
npm run build
npm run preview
```

The build checks the game catalogue, creates the Vite bundle, restores text-encoded OG artwork, generates hub/social images, writes route-specific metadata and prepares PWA assets. Production output is written to `dist/`.

### Useful checks

```bash
npm run lint
npm run test:catalog
npm run test:game
npm run test:pwa
npm run test:controls
npm run test:ai
```

## Environment configuration

The core game hub does not require an API key. Optional AI endpoints are closed by default and require server-side configuration:
- `ZAI_API_KEY`
- `ZAI_BASE_URL`

See [`.env.example`](.env.example) for the current configuration template. Never commit secrets or expose server-side API keys in client-side code. If the optional AI service is not configured, the app continues to use built-in learning hints.

Optional game synchronisation can use the Supabase environment settings documented in the project configuration. Local play should remain usable without a remote database.

## Deployment

### Vercel
1. Import [`moniruzjaman/diagnosis_game`](https://github.com/moniruzjaman/diagnosis_game) into Vercel.
2. Keep the project framework set to Vite (auto-detection is supported).
3. Configure only the optional environment variables needed by the features you intend to enable.
4. Deploy. The repository build command generates social artwork, route metadata and PWA assets.

### GitHub Pages — public release
- **Open the app:** [moniruzjaman.github.io/diagnosis_game](https://moniruzjaman.github.io/diagnosis_game/)
- **Source repository:** [github.com/moniruzjaman/diagnosis_game](https://github.com/moniruzjaman/diagnosis_game)
- **Deployment workflow:** [Deploy GitHub Pages](https://github.com/moniruzjaman/diagnosis_game/actions/workflows/deploy-pages.yml)
- **Release branch:** `main`
- **Build output:** `dist/`, built with `GITHUB_PAGES=true` and the `/diagnosis_game/` base path.

Every push to `main` triggers the Pages workflow. It installs the locked dependencies, type-checks the project, builds the Pages bundle, validates PWA output, uploads the artifact and deploys it. The repository's Pages setting must use **GitHub Actions** as its build and deployment source.

### Install on a phone or computer
1. Open the GitHub Pages link in an up-to-date browser.
2. Open the Home menu and choose **Install app** when the browser offers the native prompt.
3. If no prompt appears, use the browser menu and choose **Install app** or **Add to Home screen**.
4. Launch Agri Wisdom from the device home screen or app launcher.

The app can be explored without creating an account. Offline availability depends on the app shell and assets having been cached during a previous online visit; external links, remote sync and online-only features still require connectivity.

### Release information
- **Application version:** 1.0.0
- **Release date:** 29 December 2026
- **Distribution:** GitHub Pages (static PWA) and Vercel (companion deployment)
- **Source license:** MIT for the application code; third-party symptom photographs have separate CC BY-NC 4.0 terms.
- **Audience:** Farmers, students, agricultural trainers and extension-learning audiences.
- **Cost:** Free to use; the project is designed around browser-native features and existing free hosting allowances.
- **Support:** [Open a GitHub issue](https://github.com/moniruzjaman/diagnosis_game/issues) with the route, device/browser and steps to reproduce.

### Privacy and data notes
- Core game play and progress can be used without creating an account; local progress is stored in the browser on that device.
- Optional shared game synchronisation uses the configured Supabase service. Its availability and behaviour depend on the deployed service configuration.
- The site includes Google Analytics measurement (ID configured in the repository's HTML entry point). Analytics is separate from the local game-progress store.
- Browser speech synthesis and sound feedback use device/browser capabilities.
- Do not enter personal, confidential or sensitive information into game scenarios or issue reports.

## Project structure

```text
.
├── api/                    # Optional serverless AI endpoints
├── docs/                   # Architecture and project documentation
├── og-assets/              # Text-encoded social-preview source assets and fonts
├── public/                 # Static app assets
├── scripts/                # Build, OG, PWA and validation scripts
├── src/
│   ├── arcade/             # Quick-play games and local arcade state
│   ├── games3d/            # Three.js mini-games
│   ├── App.tsx             # Main application shell and Game Hub
│   ├── game-catalog.ts     # Stable game registry
│   ├── game-sync.ts        # Optional game synchronisation
│   ├── journey.ts          # Learning journey and progress
│   ├── speech.ts           # Browser-native read-aloud helpers
│   └── user-guide.tsx      # In-app learner guide
├── index.html              # Root document and social metadata
├── package.json
├── vercel.json
└── vite.config.ts
```

## Educational and safety note

Game illustrations and scenarios are simplified learning materials. Similar symptoms can have different causes, and field conditions vary by location, variety, crop stage and season. Do not use a game score as a field diagnosis or spray instruction. Confirm uncertain problems through direct inspection, appropriate testing and advice from qualified local agricultural extension personnel. Always follow the approved product label and applicable regulations.

## Contributing

Suggestions, bug reports and improvements are welcome. Please open an issue with the affected game or route, device/browser details and steps to reproduce. Pull requests should include a clear description and relevant checks.

## License

The application source code is released under the [MIT License](LICENSE). Third-party handbook-derived symptom photographs have separate CC BY-NC 4.0 terms and attribution requirements; do not treat those images as MIT-licensed or assume commercial reuse rights.

---

<div align="center">
  <sub>Built for practical agricultural learning — observe carefully, think critically and practise responsible IPM.</sub>
</div>
