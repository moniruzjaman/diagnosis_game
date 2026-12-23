<div align="center">
  <img width="1200" height="630" alt="KrishiAI Game Hub — 10 Bangla-first agricultural games: six main experiences and four quick-play mini-games" src="https://diagnosis-game-krishi-ai-team.vercel.app/og/og-hub-v6.jpg" />
</div>

# Agri Wisdom — Free Agricultural Learning Game Hub

## About this project

Agri Wisdom is a Bangla-first, installable Progressive Web App that brings six main rice and farm-learning experiences plus four quick-play mini-games into one Home-first learning experience. Learners practise field scouting, symptom recognition, CABI-inspired diagnosis, damage assessment, integrated pest management (IPM), and practical farm decisions. It is designed for phones and desktops, can be installed as a standalone app, and keeps game progress locally in the browser without requiring an account.

এটি বাস্তব রোগ নির্ণয় বা কীটনাশক ব্যবহারের বিকল্প নয়। মাঠের বাস্তব সিদ্ধান্তে নমুনা যাচাই, স্থানীয় কৃষি সম্প্রসারণ অধিদপ্তরের পরামর্শ এবং অনুমোদিত বালাইনাশক লেবেল অনুসরণ করুন.

## ✨ Features

- 🌾 **Walkable rice-field scouting**: Explore a tile-based paddy, walk between crop rows, inspect plants and collect symptom evidence. Mobile/touch devices use a portrait field layout; desktop uses a landscape layout.
- 🧩 **Mixed-field scenarios**: Practise distinguishing eight co-existing field problems: bacterial leaf blight (BLB), rice blast, sheath rot, sheath blight, brown planthopper, stem borer, nitrogen deficiency and potassium deficiency. Easy, Medium and Hard modes expose progressively broader evidence sets.
- 🔎 **Evidence review before diagnosis**: Review collected observations grouped into bacterial disease, fungal disease, insect pest and nutrient-deficiency categories before making a diagnosis.
- 🧠 **Multi-cause diagnosis**: Select every cause supported by the field evidence instead of forcing one diagnosis for an entire mixed field. Differential notes explain look-alikes and what needs direct inspection or testing.
- 📏 **Measure, think and act**: Practise sample-based damage/incidence assessment, risk and weather-context evaluation, and integrated pest management (IPM) decisions.
- 🔊 **Bangla audio learning**: Sound effects and optional read-aloud support announce inspected symptoms and learning feedback where the browser/device supports speech synthesis.
- 🏆 **Skills, achievements and scoring**: Earn achievements for demonstrated in-game skills; scores and skill summaries describe game performance, not professional certification.
- 🖼 **Shareable result card**: Generate a 1200×630 result image with score and demonstrated skills, then share it through the device share sheet or use the download/copy fallback.
- 🎮 **Four Home mini-games**: Crop Quickfire, Symptom–Cause Match, Field Hunt and IPM Sorter launch directly from Home; each game is loaded on demand to keep the initial app lighter.
- 🕹 **Three 3D mini-games (three.js)**: Field Snake 3D, Disease Triangle 3D and Broken Parts Match 3D run on real WebGL scenes and are lazy-loaded like the Home mini-games.
- 📚 **Encyclopedia and learner guide**: Explore agricultural terms, game instructions and the three-stage learning journey.
- 📲 **Installable, responsive PWA**: Play on phones and desktops, install where supported, and reopen previously cached app content offline.
- 🤖 **Built-in learning hints: curated, local guidance; no paid AI API or API key is required.

## 🎮 Agriculture Game Hub & Facebook Sharing

The maintained product and extension plan is in [docs/GAME_HUB_ARCHITECTURE.md](docs/GAME_HUB_ARCHITECTURE.md). The project follows a strict free-first policy: browser-native TTS/translation, local-first progress, existing free hosting quotas, and procedural Three.js/SVG assets only. No paid APIs, paid 3D generators or subscriptions. The stable bilingual game registry is in [src/game-catalog.ts](src/game-catalog.ts); new games should be registered there before adding their lazy-loaded launcher. Compatible browsers can expose the hub through optional WebMCP tools. Read-aloud uses browser SpeechSynthesis; additional language translation is delegated to the browser's own Translate feature.

The three core learning experiences remain independently playable from one Bangla-first hub:

| Experience | Direct route | What players practice |
|---|---|---|
| ধানের ডাক্তার সিমুলেশন | `/games/dhaner-daktar` | CABI-inspired observe, diagnose, measure, think and act workflow |
| স্মার্ট কৃষক ৩.০ | `/games/smart-farmer` | Scenario-based crop and farm management decisions |
| ধানের মাঠ গোয়েন্দা | `/games/rice-diagnosis` | Visual, written and audio-based rice symptom recognition |
| ফিল্ড স্নেক ৩ডি (Field Snake 3D) | `/games/field-snake-3d` | 3D paddy-grid snake: collect healthy grain and irrigation, dodge diseased leaves |
| রোগের ত্রিভুজ ৩ডি (Disease Triangle 3D) | `/games/disease-triangle` | Spin the 3D host–pathogen–environment triangle and decide which side to break |
| ভাঙা অংশ মেলান ৩ডি (Broken Parts Match 3D) | `/games/broken-parts-3d` | Identify floating broken tool pieces and snap them onto the ghosted implement |
| **Game Hub** | `/games` | Choose a game and share its direct link |

For Facebook:
1. Open the Game Hub and select **Facebook-এ শেয়ার** on the game card, or copy that game's direct route.
2. Publish the generated link in a Facebook Page, Group or personal post.
3. Players open the link and play in their browser or Facebook's in-app browser. The game remains hosted on the web.

These are Facebook-shareable web games, not a native Meta Instant Game package. Native Instant Games publication would additionally require a Meta app, SDK integration, platform configuration and review.

## 🖼 Social Preview (Open Graph)

Every share link carries a professional 1200×630 preview card with correctly shaped Bangla typography:

| Route | Preview image |
|---|---|
| `/` and `/games` (Game Hub) | `/og/og-hub.jpg` |
| `/games/dhaner-daktar` | `/og/og-dhaner-daktar.jpg` |
| `/games/smart-farmer` | `/og/og-smart-farmer.jpg` |
| `/games/rice-diagnosis` | `/og/og-rice-scout.jpg` |

- Root meta tags (Open Graph + Twitter card + JSON-LD) live in `index.html` and point at `https://diagnosis-game-krishi-ai-team.vercel.app`.
- `scripts/build-route-meta.mjs` runs after `vite build` and copies `dist/index.html` into `dist/games/**` with route-specific title, description, preview image and canonical URL. Vercel serves these static files before the SPA rewrite, so crawlers (Facebook, Messenger, WhatsApp, Telegram, LinkedIn, X) read per-game cards while players still get the single-page app.
- The preview JPEGs are rendered from HTML templates with Chromium (see `scripts/og_render.py` in the tooling workspace) — this keeps Bengali conjuncts and vowel signs pixel-perfect, which server-side text-to-image libraries do not guarantee. All seven routes (hub + six games, including the three 3D mini-games) have their own card; the 3D cards show the game's objective, learning checklist and a flat-vector infographic (paddy grid with grain/drops/diseased leaves, the host–pathogen–environment triangle with a broken side, the ghost-slot part-matching board).
- Because the repository stays text-only, the images are committed as base64 text in `og-assets/*.jpg.b64`; `scripts/decode-og-assets.mjs` (part of `npm run build`) restores them into `dist/og/` on every deploy. Each card is 75–100 KB, safely under the WhatsApp preview limit.
- After deploying, validate a link once in the Facebook Sharing Debugger to refresh its cached card.

## 🕹 3D Mini-Games & Immersive Play

The hub ships three real three.js mini-games (`src/games3d/`), each lazily loaded as its own chunk:

| Game | Route | Teaching focus |
|---|---|---|
| ফিল্ড স্নেক ৩ডি | `/games/field-snake-3d` | Healthy inputs vs. disease sources on a walkable 3D paddy grid |
| রোগের ত্রিভুজ ৩ডি | `/games/disease-triangle` | The plant-pathology disease triangle: host × pathogen × environment |
| ভাঙা অংশ মেলান ৩ডি | `/games/broken-parts-3d` | Broken-parts image matching for common farm implements |

**Strategic bar hiding during play.** Each game reports its play state to the app via an
`onImmersive` callback. The moment a round starts, `App` enters immersive mode:

- the top header (brand, navigation pills) and the bottom footer slide away with an animated transition;
- floating chrome (the guide and install buttons) hides itself via a `body.immersive-3d` CSS rule;
- the game canvas expands to the full viewport (`h-[100dvh]`), keeping only the game's own HUD;
- on pause, game-over or back-to-menu the bars slide back in automatically, and navigation away
  from the game always resets immersive mode.

Best scores and achievements for all three games are stored in the same arcade store
(`src/arcade/store.ts`) used by the Home mini-games, so streaks and unlocks continue to work.

## 📖 User Guide (ব্যবহার নির্দেশিকা)

A built-in Bangla user guide ships with the app (`src/user-guide.tsx`, mounted around the game via `src/main.tsx`):

- A floating **নির্দেশিকা** button is visible on every page — the hub and all three games — and opens the full guide as a modal.
- The guide covers quick start, the mixed-field CABI-inspired simulation, Smart Farmer 3.0, ধানের মাঠ গোয়েন্দা, the learning journey and sharing, as expandable sections with tips.
- Deep links can pre-open a section, e.g. `/games?guide=diagnosis` or `/games/smart-farmer?guide=farmer`.

## 🎓 Rice Doctor Journey (ধানের ডাক্তার যাত্রা)

The three games are linked into one smart learning path (`src/journey.ts`), from spotting symptoms to becoming a Rice Doctor:

| Step | Game | Skill |
|---|---|---|
| ১ • গোয়েন্দা | ধানের মাঠ গোয়েন্দা | spot symptoms in the field |
| ২ • নির্ণয় | ধানের ডাক্তার সিমুলেশন | full CABI 5-step diagnosis |
| ৩ • ব্যবস্থাপনা | স্মার্ট কৃষক ৩.০ | season-long management decisions |

- The hub renders a **ধানের ডাক্তার যাত্রা** card with per-stage status, best scores (XP), a progress bar and the recommended next step. All four quick-play mini-games are also visible directly on Home; opening one downloads only that game's code, and returning takes the learner back to Home. No stage is locked — every game stays freely playable.
- Completion flows into the journey automatically: the React simulation records its summary score; the two iframe games `postMessage` their final score to the app shell, which records it.
- Finishing all three stages earns the **ধানের ডাক্তার** certificate on the hub, with Facebook share and copy-link buttons.
- Progress persists in the browser via `localStorage` (key `krishi-journey-v1`); no login required. A dismissible toast hands players off to the next step right after each first-time completion.

## ℹ️ About the Game Hub

The hub brings together three complementary experiences: visual symptom recognition, a CABI-inspired rice diagnosis simulation, and scenario-based farm management. It is intended for farmers, students, trainers and agricultural extension learning. The games demonstrate observation and decision processes; they do not confirm field diagnoses or replace local technical advice. Scores and journey progress stay in the user's browser storage, and profile entry is optional.

## 📲 Installable PWA and Offline Use

- The hub is a standalone-installable Progressive Web App (PWA), not just a browser bookmark. Its install control uses the browser's native install prompt when the platform exposes it.
- The web manifest provides standalone display mode and 192×192 / 512×512 app icons. A scoped service worker precaches the app shell and Vite-built application assets, and precaches the two locally hosted game entry pages. Once installed and opened online at least once, the hub and locally hosted game experiences can reopen offline; online AI services still require connectivity.
- The first install requires an internet connection. Previously downloaded application assets and visited same-origin pages can reopen offline; AI endpoints, external iframe content and live online services still require connectivity.
- The build supports both the Vercel root domain and the GitHub Pages project path (/diagnosis_game/) without breaking manifest, icon or service-worker URLs.

## 🚀 Deployment Options

### Option 1: Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/moniruzjaman/diagnosis_game)

**Vercel deployment can include AI-powered features:**
- Dynamic hint generation based on game context
- AI Q&A assistant for agricultural questions

The AI endpoints are **closed by default**. They only answer once `ZAI_API_KEY`
and `ZAI_BASE_URL` are configured as environment variables of the Vercel
project; without them they answer `503 AI_NOT_CONFIGURED` and the game keeps
using its built-in Bengali hints. See [`.env.example`](.env.example) for the
full list of optional variables.

They are hardened by design: cross origin callers are rejected unless
`ALLOWED_ORIGINS` allows them, every input is allow listed and length capped,
each IP has a request budget, and upstream error details are never forwarded to
the browser.

1. Click the button above or go to [Vercel](https://vercel.com)
2. Import the repository: `https://github.com/moniruzjaman/diagnosis_game`
3. Vercel will automatically detect the Vite framework
4. Click Deploy

The project includes:
- `vercel.json` - Configuration for optimal deployment
- `api/` - Serverless functions for AI features

### Option 2: Deploy to GitHub Pages (Static)

GitHub Pages deployment works as a static site without AI features.

1. Push the code to your GitHub repository
2. Go to your repository **Settings** → **Pages**
3. Under "Build and deployment" → Source, select **"GitHub Actions"**
4. The repository includes `.github/workflows/deploy-pages.yml`; merging to `main` automatically builds and publishes the PWA through GitHub Actions
5. Your site will be available at: `https://[username].github.io/diagnosis_game/`

## 🏃 Run Locally

**Prerequisites:** Node.js 18+

1. Clone the repository:
   ```bash
   git clone https://github.com/moniruzjaman/diagnosis_game.git
   cd diagnosis_game
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:3000 in your browser

**Note:** The Vite dev server only serves the frontend. To exercise the `/api`
endpoints locally, run the Vercel dev server next to it:
```bash
npm install -g vercel
npx vercel dev --listen 3001
```
`vercel dev` starts the app on port 3000 (from `vercel.json`) and serves the
serverless functions on port 3001, which is where the Vite `/api` proxy points.
Without a configured `ZAI_API_KEY` the endpoints answer `503` and the game keeps
using its built-in hints.

## 🔨 Build for Production

```bash
npm run build
```

The production build will be created in the `dist` folder.

## 🛠 Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS 4
- **Animations**: Motion (Framer Motion)
- **Icons**: Lucide React
- **AI Integration**: Z.AI chat completions API (optional, only enabled when a key is configured)

## 🎮 Game Phases

The rice-doctor simulation follows an evidence-led, CABI-inspired learning workflow:

1. **Observe (মাঠ পর্যবেক্ষণ)**: Walk through a tile-based rice field, inspect crop symptoms and collect evidence. Desktop supports keyboard movement; touch devices use on-screen controls and a portrait-oriented field. A minimap, collected-sample hotbar and hint beacon support exploration.
2. **Review (আলামত পর্যালোচনা)**: Bring all collected findings together and group them as bacterial disease, fungal disease, insect pest or nutrient deficiency. Learners can review the evidence before choosing a cause.
3. **Diagnose (সমস্যা ও কারণ নির্ণয়)**: Identify all represented causes in a mixed field. The simulation includes BLB, rice blast, sheath rot, sheath blight, brown planthopper, stem borer, nitrogen deficiency and potassium deficiency. It highlights differential diagnosis and the need for confirmation.
4. **Measure (ক্ষতির মাত্রা পরিমাপ)**: Practise sampling and estimating symptom incidence. In-game sample exercises are learning activities, not validated field-specific economic thresholds or spray recommendations.
5. **Think (ঝুঁকি ও প্রেক্ষাপট বিশ্লেষণ)**: Consider crop condition and environmental context before deciding what the evidence means.
6. **Act (সমন্বিত বালাই ব্যবস্থাপনা)**: Choose practical IPM-oriented responses, prioritising monitoring, prevention and non-chemical options where appropriate.
7. **Summary (শেখার ফলাফল)**: Review score, achievements and demonstrated skill areas; create and share a visual result card.

The field sprites are schematic teaching illustrations, not diagnostic photographs. Similar symptoms can have different causes; inspect plants and pests directly and use soil/plant testing or local DAE/BRRI advice when needed.

## 📁 Project Structure

```
diagnosis_game/
├── api/                    # Vercel serverless functions
│   ├── _ai.ts             # Shared hardening helpers for the AI endpoints
│   ├── ai-hint.ts         # AI hint generation endpoint
│   ├── ai-qa.ts           # AI Q&A endpoint
│   └── package.json       # API dependencies
├── src/
│   ├── App.tsx            # Main application component
│   ├── main.tsx           # Application entry point
│   ├── index.css          # Global styles
│   └── ai-service.ts      # AI API client utilities
├── .github/workflows/     # GitHub Actions (CI)
├── vercel.json            # Vercel deployment configuration
├── vite.config.ts         # Vite build configuration
└── package.json           # Project dependencies
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License

## 🙏 Credits

Created with ❤️ for agricultural education and awareness.
