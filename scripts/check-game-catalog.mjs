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

const orderBlock = journeyUi.match(/const MISSION_ORDER = \[([\s\S]*?)\];/);
assert.ok(orderBlock, 'Every registered game must be included in the learning journey order.');
const journeyIds = [...orderBlock[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
assert.deepEqual([...journeyIds].sort(), [...ids].sort(), 'Every registered game must appear exactly once in the learning journey.');
assert.deepEqual(journeyIds.slice(0, 4), ['rice-scout', 'crop-doctor-wizard', 'rice-doctor', 'smart-farmer'], 'The recommended mission order must match the four-stage learning path.');
const trackingBlock = journeyUi.match(/const MISSION_TRACKING:[\s\S]*?= \{([\s\S]*?)\n\};/);
assert.ok(trackingBlock, 'Every learning mission must declare a completion tracker.');
const trackedIds = [...trackingBlock[1].matchAll(/^\s*'([^']+)':/gm)].map((match) => match[1]);
assert.deepEqual([...trackedIds].sort(), [...ids].sort(), 'Every mission must have a completion tracker; no game may silently disappear.');
assert.match(journeyCore, /'scout' \| 'wizard' \| 'doctor' \| 'farmer'/, 'The four-stage journey must include Crop Doctor Wizard.');
assert.match(journeyCore, /const STAGE_IDS: JourneyGameId\[\] = \['scout', 'wizard', 'doctor', 'farmer'\]/, 'The completion denominator must include all four stages.');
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
assert.match(app, /Music2 className/, 'Game sound effects must use a distinct icon from read-aloud TTS.');
assert.match(app, /Volume2 className/, 'Read-aloud TTS must retain its speaker icon.');
assert.match(app, /JOURNEY_STAGES\.length} \{copy\.steps\}/, 'The progress display must use the actual four-stage journey count.');

const ogRoutes = [...routeMeta.matchAll(/dir: 'games\/([^']+)', asset: '([^']+)'/g)];
assert.equal(ogRoutes.length, ids.length, 'Every catalogued game must have a route-specific OG metadata entry.');
assert.ok(ogRoutes.some(([, route, asset]) => route === 'crop-doctor-wizard' && asset === 'crop-doctor-wizard'), 'Crop Doctor Wizard must have its own OG route metadata.');
assert.match(brandAssets, /\['crop-doctor-wizard', 'public\/symptom-photos\/chlorosis-1\.jpg'/, 'Crop Doctor Wizard must have dedicated OG artwork generated from local assets.');
console.log('Game registry, four-stage learning journey, result sharing and OG metadata checks passed: ' + ids.length + ' games.');
