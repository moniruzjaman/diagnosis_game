import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../src/game-catalog.ts', import.meta.url), 'utf8');
const journeyUi = fs.readFileSync(new URL('../src/UnifiedJourney.tsx', import.meta.url), 'utf8');
const journeyCore = fs.readFileSync(new URL('../src/journey.ts', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const wizard = fs.readFileSync(new URL('../src/games/WizardGame.tsx', import.meta.url), 'utf8');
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
const trackingBlock = journeyUi.match(/const MISSION_TRACKING:[\s\S]*?= \{([\s\S]*?)\n\};/);
assert.ok(trackingBlock, 'Every learning mission must declare a completion tracker.');
const trackedIds = [...trackingBlock[1].matchAll(/^\s*'([^']+)':/gm)].map((match) => match[1]);
assert.deepEqual([...trackedIds].sort(), [...ids].sort(), 'Every mission must have a completion tracker; no game may silently disappear.');
assert.match(journeyCore, /'scout' \| 'wizard' \| 'doctor' \| 'farmer'/, 'The four-stage journey must include Crop Doctor Wizard.');
assert.match(app, /completeStage\('wizard'/, 'Crop Doctor Wizard completion must update learner progress.');
assert.match(wizard, /onComplete\?\.\(totalScore, maxScore\)/, 'Wizard must report its final score when the run completes.');
assert.match(wizard, /onShareResult\(totalScore, maxScore\)/, 'Wizard result sharing must preserve score and maximum score.');
console.log('Game registry and learning journey checks passed: ' + ids.length + ' games are catalogued, routed and tracked.');
