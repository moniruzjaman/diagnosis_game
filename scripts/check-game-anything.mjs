import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../games/diagnosis/game/index.html', import.meta.url), 'utf8');
const publicCopy = readFileSync(new URL('../public/games/diagnosis/game/index.html', import.meta.url), 'utf8');
assert.equal(publicCopy, source, 'Vite public game copy must stay identical to the manifest entry');
assert.match(source, /<html lang="bn">/, 'game must declare Bangla as its primary language');
assert.doesNotMatch(source, /http-equiv="refresh"/i, 'game entry must not redirect away from gameplay');
for (const marker of ['ধাপ ১', 'ধাপ ২', 'ধাপ ৩', 'ধাপ ৪', 'ধাপ ৫', 'renderResult', 'function reset', 'data-choice']) {
  assert.ok(source.includes(marker), `missing gameplay marker: ${marker}`);
}
const scriptStart = source.indexOf('<script>');
const scriptEnd = source.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'standalone game script must exist');
const script = source.slice(scriptStart + '<script>'.length, scriptEnd);
new Function(script);
console.log('Game-Anything standalone gameplay smoke checks passed.');
