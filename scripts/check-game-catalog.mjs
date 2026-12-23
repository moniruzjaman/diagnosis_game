import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../src/game-catalog.ts', import.meta.url), 'utf8');
const ids = [...source.matchAll(/\{ id:'([^']+)'/g)].map((match) => match[1]);
assert.equal(ids.length, 10, 'The launch registry should contain the current ten games.');
assert.equal(new Set(ids).size, ids.length, 'Game ids must be unique.');
for (const required of ['rice-scout','rice-doctor','smart-farmer','field-snake-3d','disease-triangle-3d','broken-parts-3d','field-hunt','symptom-match','crop-quickfire','ipm-sorter']) {
  assert.ok(ids.includes(required), `Missing registered game: ${required}`);
}
assert.match(source, /export const HUB_GAMES/);
console.log('Game registry checks passed: 10 unique games, all expected IDs present.');
