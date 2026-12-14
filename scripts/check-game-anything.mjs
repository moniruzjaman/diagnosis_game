import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../games/diagnosis/game/index.html', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const publicCopy = readFileSync(new URL('../public/games/diagnosis/game/index.html', import.meta.url), 'utf8');
assert.equal(publicCopy, source, 'Vite public game copy must stay identical to the manifest entry');
assert.match(workflow, /permissions:\\s*\\n\\s+contents:\\s*read/,
  'CI workflow must declare least-privilege read-only repository permissions');
assert.match(workflow, /cancel-in-progress:\\s*true/,
  'CI workflow must cancel superseded branch runs');
assert.match(workflow, /timeout-minutes:\\s*15/,
  'CI verification job must have an execution timeout');
assert.ok(workflow.includes('name: game-validation-failure'),
  'CI workflow must retain the game validation log when the check fails');
assert.ok(source.includes('<html lang="bn">'), 'game must use Bangla as its primary language');
assert.ok(source.includes('function speak('), 'game must include browser speech support');
assert.ok(source.includes('lang="bn-BD"'), 'speech must request Bangla Bangladesh');
assert.ok(source.includes('function svg('), 'game must draw visible symptom illustrations');

for (const marker of [
  'দৃশ্যমান আলামত', 'শুনুন', 'সব আলামত শুনুন', 'আলামত একসঙ্গে পড়ুন',
  'ব্যাকটেরিয়াজনিত পাতাপোড়া', 'ধানের ব্লাস্ট', 'খোলপোড়া', 'ধানের খোলপচা',
  'বাদামী গাছফড়িং', 'কাণ্ড/শীষ ছিদ্রকারী পোকা',
  'function symptomCards', 'function render', 'function progressionSvg',
  'রোগ/পোকার অগ্রগতির Simulation', 'simTimer=setInterval',
  'শিক্ষামূলক দৃশ্যায়ন', 'ফলাফল শুনুন', 'সমন্বিত ব্যবস্থাপনা',
  'শিক্ষামূলক সিমুলেশন'
]) assert.ok(source.includes(marker), 'missing symptom-learning feature: ' + marker);

assert.ok(source.includes('setStep("diagnose")'), 'inspection must progress to diagnosis');
assert.ok(source.includes('setStep("report")'), 'management must progress to results');

function extractExpression(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.ok(start >= 0, label + ' declaration must exist');
  const expressionStart = source.indexOf('=', start) + 1;
  const end = source.indexOf(endMarker, expressionStart);
  assert.ok(end > expressionStart, label + ' declaration must be complete');
  return source.slice(expressionStart, end).trim().replace(/;$/, '');
}

const cases = new Function('return ' + extractExpression('const cases=', '\nconst progressions=', 'cases'))();
const progressions = new Function('return ' + extractExpression('const progressions=', '\nfunction ', 'progressions'))();
const referenceSet = JSON.parse(readFileSync(new URL('../reference-sets/rice-simulation-golden.json', import.meta.url), 'utf8'));
const referenceManifest = JSON.parse(readFileSync(new URL('../reference-sets/manifest.json', import.meta.url), 'utf8'));
const ciFailureModes = JSON.parse(readFileSync(new URL('../tests/fixtures/ci-failure-modes.json', import.meta.url), 'utf8'));
assert.equal(ciFailureModes.schemaVersion, 1, 'CI failure-mode fixture schema must be supported');
assert.ok(ciFailureModes.cases.length >= 8, 'known game CI failure modes must remain catalogued');
for (const failure of ciFailureModes.cases) {
  assert.ok(failure.id && failure.fault && failure.expectedFailure && failure.repair,
    'every CI failure-mode fixture must include a reproducible fault, expected failure, and repair');
}
assert.equal(referenceSet.schemaVersion, 1, 'golden reference-set schema must be supported');
assert.equal(referenceManifest.id, 'diagnosis-game-rice-simulation-reference-set',
  'the rice simulation reference-set manifest must be present');
assert.deepEqual(referenceManifest.expectedCaseIds, referenceSet.cases.map(item => item.id),
  'reference-set manifest and golden cases must stay in sync');
const expectedIds = referenceSet.cases.map(item => item.id);
assert.equal(new Set(expectedIds).size, expectedIds.length, 'golden reference-set IDs must be unique');
for (const item of referenceSet.cases) {
  assert.ok(item.label && item.distinction, item.id + ' must document its diagnostic distinction');
  assert.ok(item.sources.length > 0 && item.sources.every(url => url.startsWith('https://')),
    item.id + ' must include HTTPS source provenance');
}
assert.deepEqual(cases.map(item => item.id).sort(), [...expectedIds].sort(),
  'the six expected rice disease/pest cases must remain available');
assert.deepEqual(Object.keys(progressions).sort(), [...expectedIds].sort(),
  'every case must have its own progression; no case may silently fall back to another');

for (const id of expectedIds) {
  const stages = progressions[id];
  assert.equal(stages.length, 4, id + ' must have exactly four progression stages');
  for (const [index, stage] of stages.entries()) {
    for (const field of ['title', 'detail', 'voice']) {
      assert.equal(typeof stage[field], 'string', id + ' stage ' + (index + 1) + ' must have ' + field);
      assert.ok(stage[field].trim().length > 0, id + ' stage ' + (index + 1) + ' has empty ' + field);
    }
  }
}
for (const item of referenceSet.cases) {
  assert.ok(progressions[item.id][0].detail.includes(item.firstStageCue),
    item.id + ' first stage must preserve its golden diagnostic cue');
}
assert.notEqual(progressions.sheathrot, progressions.sheath,
  'sheath rot and sheath blight must remain distinct progressions');
assert.match(progressions.sheathrot[0].detail, /ওপরের খোলে/,
  'sheath rot must begin on the upper sheath enclosing the young panicle');
assert.match(progressions.sheath[0].detail, /নিচের পাতার খোলে/,
  'sheath blight must begin on the lower sheath near soil/water level');

const scriptStart = source.indexOf('<script>');
const scriptEnd = source.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'game script must exist');
const inlineScript = source.slice(scriptStart + 8, scriptEnd);
new Function(inlineScript);
assert.ok(inlineScript.includes('clearInterval(simTimer)'),
  'simulation interval must be cleared when leaving/restarting a step');
assert.ok(inlineScript.includes('simStage>=stages.length-1'),
  'simulation must stop at its final stage rather than advancing indefinitely');

console.log('Passed: Bangla learning UI, six case mappings, four complete stages per case, sheath disease distinction, source/public parity, JS syntax, and simulation timer/end-state checks.');
