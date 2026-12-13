import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../games/diagnosis/game/index.html', import.meta.url), 'utf8');
const publicCopy = readFileSync(new URL('../public/games/diagnosis/game/index.html', import.meta.url), 'utf8');
assert.equal(publicCopy, source, 'Vite public game copy must stay identical to the manifest entry');
assert.ok(source.includes('<html lang="bn">'), 'game must use Bangla as its primary language');
assert.ok(source.includes('function speak('), 'game must include browser speech support');
assert.ok(source.includes('lang="bn-BD"'), 'speech must request Bangla Bangladesh');
assert.ok(source.includes('function svg('), 'game must draw visible symptom illustrations');
for (const marker of [
  'দৃশ্যমান আলামত', 'শুনুন', 'সব আলামত শুনুন', 'আলামত একসঙ্গে পড়ুন',
  'ব্যাকটেরিয়াজনিত পাতাপোড়া', 'ধানের ব্লাস্ট', 'খোলপোড়া', 'ধানের খোলপচা',
  'বাদামী গাছফড়িং', 'কাণ্ড/শীষ ছিদ্রকারী পোকা',
  'function symptomCards', 'function render', 'function progressionSvg', 'রোগ/পোকার অগ্রগতির Simulation', 'simTimer=setInterval', 'শিক্ষামূলক দৃশ্যায়ন', 'ফলাফল শুনুন',
  'সমন্বিত ব্যবস্থাপনা', 'শিক্ষামূলক সিমুলেশন'
]) assert.ok(source.includes(marker), 'missing symptom-learning feature: ' + marker);
assert.ok(source.includes('setStep("diagnose")'), 'inspection must progress to diagnosis');
assert.ok(source.includes('setStep("report")'), 'management must progress to results');
const scriptStart = source.indexOf('<script>');
const scriptEnd = source.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'game script must exist');
new Function(source.slice(scriptStart + 8, scriptEnd));
console.log('Visible symptom, Bangla audio, disease/pest simulation checks passed.');
