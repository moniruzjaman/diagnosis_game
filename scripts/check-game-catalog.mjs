import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../src/game-catalog.ts', import.meta.url), 'utf8');
const journeyUi = fs.readFileSync(new URL('../src/UnifiedJourney.tsx', import.meta.url), 'utf8');
const journeyCore = fs.readFileSync(new URL('../src/journey.ts', import.meta.url), 'utf8');
const i18n = fs.readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const wizard = fs.readFileSync(new URL('../src/games/WizardGame.tsx', import.meta.url), 'utf8');
const routeMeta = fs.readFileSync(new URL('../scripts/build-route-meta.mjs', import.meta.url), 'utf8');
const brandAssets = fs.readFileSync(new URL('../scripts/build-brand-assets.mjs', import.meta.url), 'utf8');
const ids = [...source.matchAll(/\{\s*id:'([^']+)'/g)].map((match) => match[1]);
const routes = [...source.matchAll(/route:'([^']+)'/g)].map((match) => match[1]);

assert.ok(ids.length > 0, 'The game registry must contain at least one game.');
assert.equal(new Set(ids).size, ids.length, 'Game ids must be unique.');
for (const id of ids) {
  assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid game id: ' + id);
}
assert.match(source, /export const HUB_GAMES/);
assert.match(source, /export interface HubGame/);
assert.equal(routes.length, ids.length, 'Every registered game must declare a direct route.');
assert.equal(new Set(routes).size, routes.length, 'Every registered game must have a unique direct route.');
assert.ok(routes.every((route) => route.startsWith('/games/')), 'Game routes must live under /games/.');

assert.match(journeyUi, /HUB_GAMES\.map\(\(game\)/, 'The unified journey must render directly from the game registry.');
assert.match(app, /const game = HUB_GAMES\.find\(\(item\) => item\.id === gameId\)/, 'External game launch requests must resolve through the central registry.');
assert.doesNotMatch(journeyUi, /MISSION_ORDER|MISSION_TRACKING|ROUTE_TO_TAB/, 'Journey ordering, tracking and routing must not be duplicated in the UI.');
const entries = [...source.matchAll(/\{\s*id:'([^']+)'([\s\S]*?)\}/g)];
assert.equal(entries.length, ids.length, 'Every registry entry must be parseable.');
for (const [, id, fields] of entries) {
  assert.ok(/(?:stageId|arcadeId):'[^']+'/.test(fields), 'Every game needs an explicit progress tracker: ' + id);
  if (/stageId:/.test(fields)) assert.match(fields, /tab:'[^']+'/, 'Every core stage needs a launch tab: ' + id);
  if (/launchMode:'arcade'/.test(fields)) assert.match(fields, /arcadeId:'[^']+'/, 'Arcade launchers need a real arcade store ID: ' + id);
  if (/launchMode:'route'/.test(fields)) assert.match(fields, /tab:'[^']+'/, 'Route launchers need an App tab: ' + id);
}
const stageIds = entries.map(([, , fields]) => fields.match(/stageId:'([^']+)'/)?.[1]).filter(Boolean);
assert.deepEqual(stageIds, ['scout', 'wizard', 'doctor', 'farmer'], 'The four core stages and their recommended order must remain intact.');
assert.match(journeyCore, /LEGACY_JOURNEY_KEY = 'krishi-journey-v1'/, 'The v1 progress key must remain available for migration.');
assert.match(journeyCore, /saveJourney\(migrated\)/, 'Legacy progress must be copied into the v2 store.');
assert.match(journeyCore, /export function resetJourney/, 'Both progress schema versions must be resettable.');
assert.match(journeyCore, /export function recordStage\(id: JourneyGameId, score: number, passed: boolean\)/, 'Only explicit passed core stages can be completed.');
assert.match(app, /resetJourney\(\)/, 'The settings reset must clear both journey schema versions.');
assert.match(journeyCore, /CORE_GAMES = HUB_GAMES\.filter\(\(game\) => game\.stageId\)/, 'Core stages must derive from the game registry.');
assert.equal((i18n.match(/wizard: \{ step:/g) ?? []).length, 2, 'Bangla and English dictionaries must both define the Wizard stage.');
assert.match(app, /completeStage\('wizard'/, 'Crop Doctor Wizard completion must update learner progress.');
assert.match(wizard, /onComplete\?\.\(totalScore, maxScore\)/, 'Wizard must report its final score when the run completes.');
assert.match(wizard, /onShareResult\(totalScore, maxScore\)/, 'Wizard result sharing must preserve score and maximum score.');
assert.match(wizard, /window\.location\.href/, 'Wizard result sharing must include its direct game URL for the route OG preview.');
assert.match(app, /scoreLabel/, 'Shared results must include the score context.');

assert.match(app, /https:\/\/moniruzjaman\.github\.io\/diagnostic-field-guide\//, 'The companion hub must link to the live Diagnostic Field Guide.');

assert.match(app, /https:\/\/cabi-diagnosis\.vercel\.app\//, 'The companion hub must use the canonical CABI Vercel app URL.');
assert.match(app, /https:\/\/cabi-diagnosis\.vercel\.app\/og-share\.png/, 'The CABI preview must load from the same Vercel app origin.');
assert.match(app, /https:\/\/agrichem-guide\.vercel\.app\/\?from=share/, 'The companion hub must use the canonical AgriChem share URL.');
assert.match(app, /https:\/\/agrichem-guide\.vercel\.app\/og-image\.png\?v=20261223/, 'The AgriChem preview must load the cache-busted OG asset from its Vercel app origin.');
assert.match(app, /https:\/\/moniruzjaman\.github\.io\/diagnostic-field-guide\/og-image\.jpg/, 'The Diagnostic Field Guide card must show its own OG preview.');
assert.match(app, /https:\/\/moniruzjaman\.github\.io\/portfolio\/portrait\.jpg/, 'The portfolio card must show its published preview image.');
assert.match(app, /home-navigation-drawer/, 'All navigation must be available from the Home drawer.');
assert.match(app, /beforeinstallprompt/, 'The Home drawer must capture the native PWA installation prompt.');
assert.match(app, /aria-modal="true"/, 'The Home drawer must expose an accessible modal dialog.');
assert.match(app, /<Menu className/, 'The compact header must use a single Home drawer icon.');

assert.match(app, /home-navigation-drawer/, 'All navigation must be available from the Home drawer.');
assert.match(app, /beforeinstallprompt/, 'The Home drawer must capture the native PWA installation prompt.');
assert.match(app, /ArrowUpRight className/, 'Companion app links must show their external-navigation affordance.');
assert.match(app, /https:\/\/moniruzjaman\.github\.io\/portfolio\//, 'The companion hub must link to the author portfolio.');
assert.match(app, /diagnostic-field-guide\/og-image\.jpg/, 'The Diagnostic Field Guide card must show its OG image.');
assert.match(app, /portfolio\/portrait\.jpg/, 'The portfolio card must show its published portrait preview image.');
assert.match(app, /উদ্ভাবক ও সহযোগী অ্যাপ/, 'The companion portfolio link must retain the requested Bangla innovator branding.');
assert.match(app, /Innovator & Companion Apps/, 'The companion portfolio link must retain the English innovator branding.');
assert.doesNotMatch(app, /লেখকের পোর্টফোলিও|Author Portfolio|KRISHIAI • GAME RESULT/, 'Legacy author and KrishiAI result branding must not regress into Agri Wisdom.');
assert.match(app, /<FieldScenery language=\{language\} compact=\{activeGame !== 'hub'\} \/>/, 'The seasonal field scene must remain present on every game tab.');
assert.match(app, /আপনার শেখার সঙ্গী|Your learning companion/, 'The learning-companion identity must remain visible in the game shell.');
assert.match(app, /কম বাধা, বেশি শেখা\.|Less friction\. More learning\./, 'The Settings scene must retain the requested dialogue copy.');
assert.match(app, /fixed inset-0 z-\\[500\\] flex min-h-\\[100dvh\\] w-full/, 'The learner Profile must open as an immersive full-screen scene, not a compact modal.');
assert.match(app, /role="dialog"\\s+aria-modal="true"\\s+aria-labelledby="profile-dialog-title"/, 'The full-screen Profile scene must expose accessible modal semantics.');
assert.match(app, /fixed inset-0 z-\\[510\\] flex min-h-\\[100dvh\\] w-full/, 'Settings must open as an immersive full-screen scene above the game shell.');
assert.match(app, /max-w-none flex-col overflow-hidden rounded-none/, 'Settings must use the full viewport rather than a centered narrow dialog.');
assert.match(app, /আপনার শেখার পথটা একটু নিজের মতো করে সাজিয়ে নিন/, 'The Profile scene must show the requested learning-path welcome dialogue.');
assert.match(app, /Music2 className/, 'Game sound effects must use a distinct icon from read-aloud TTS.');
assert.match(app, /Volume2 className/, 'Read-aloud TTS must retain its speaker icon.');
assert.match(app, /JOURNEY_STAGES\.length} \{copy\.steps\}/, 'The progress display must use the actual four-stage journey count.');

const ogRoutes = [...routeMeta.matchAll(/dir: 'games\/([^']+)', asset: '([^']+)'/g)];
assert.equal(ogRoutes.length, ids.length, 'Every catalogued game must have a route-specific OG metadata entry.');
assert.ok(ogRoutes.some(([, route, asset]) => route === 'crop-doctor-wizard' && asset === 'crop-doctor-wizard'), 'Crop Doctor Wizard must have its own OG route metadata.');
assert.match(brandAssets, /\['crop-doctor-wizard', 'public\/symptom-photos\/chlorosis-1\.jpg'/, 'Crop Doctor Wizard must have dedicated OG artwork generated from local assets.');
console.log('Catalog-driven journey, four-stage migration, result sharing and OG metadata checks passed: ' + ids.length + ' games.');
