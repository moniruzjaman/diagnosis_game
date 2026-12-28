import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../src/game-catalog.ts', import.meta.url), 'utf8');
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
console.log('Game registry checks passed: ' + ids.length + ' registered games; ids and direct routes are unique.');
