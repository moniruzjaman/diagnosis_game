import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../games/diagnosis/game/index.html', import.meta.url), 'utf8');
const publicCopy = readFileSync(new URL('../public/games/diagnosis/game/index.html', import.meta.url), 'utf8');
assert.equal(publicCopy, source, 'Vite public game copy must stay identical to the manifest entry');
assert.match(source, /<html lang="bn">/, 'game must declare Bangla as its primary language');
assert.doesNotMatch(source, /http-equiv="refresh"/i, 'game entry must not redirect away from gameplay');
for (const marker of [
  'মাঠে প্রবেশ করুন', 'প্রমাণ সংগ্রহ', 'রোগ শনাক্তকরণ', 'নমুনা জরিপ',
  'পরিবেশ বিশ্লেষণ', 'কৃষি সিদ্ধান্ত', 'অভিযান প্রতিবেদন',
  'মাঠ প্রতিবেদন তৈরি করুন', 'function reset', 'data-option',
  'actions.size===0', 'stage=5;render()', 'আবার অভিযান শুরু'
]) {
  assert.ok(source.includes(marker), `missing interactive game marker: ${marker}`);
}
assert.match(source, /bindChoice\(weather,"multi"/, 'environment investigation must support multi-select');
assert.match(source, /bindChoice\(actions,"multi"/, 'management planning must support multi-select');
assert.match(source, /bindNext\(\(\)=>\{if\(\[0,1,2,4\]/, 'final management selection must advance to the report');
const scriptStart = source.indexOf('<script>');
const scriptEnd = source.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'standalone game script must exist');
new Function(source.slice(scriptStart + '<script>'.length, scriptEnd));
console.log('Interactive field-investigation game smoke checks passed.');
