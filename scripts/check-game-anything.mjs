import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../games/diagnosis/game/index.html', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const publicCopy = readFileSync(new URL('../public/games/diagnosis/game/index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const fieldWorld = readFileSync(new URL('../src/field-world.tsx', import.meta.url), 'utf8');
const smartFarmer = readFileSync(new URL('../public/smart_farmer_game_v3.html', import.meta.url), 'utf8');
const journey = readFileSync(new URL('../src/journey.ts', import.meta.url), 'utf8');
assert.equal(publicCopy, source, 'Vite public game copy must stay identical to the manifest entry');
assert.match(workflow, /permissions:\s*\n\s+contents:\s*read/,
  'CI workflow must declare least-privilege read-only repository permissions');
assert.match(workflow, /cancel-in-progress:\s*true/,
  'CI workflow must cancel superseded branch runs');
assert.match(workflow, /timeout-minutes:\s*15/,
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
const scientificEvidence = JSON.parse(readFileSync(new URL('../reference-sets/rice-disease-evidence.json', import.meta.url), 'utf8'));
const ciFailureModes = JSON.parse(readFileSync(new URL('../tests/fixtures/ci-failure-modes.json', import.meta.url), 'utf8'));
assert.equal(ciFailureModes.schemaVersion, 1, 'CI failure-mode fixture schema must be supported');
assert.ok(ciFailureModes.cases.length >= 8, 'known game CI failure modes must remain catalogued');
for (const failure of ciFailureModes.cases) {
  assert.ok(failure.id && failure.fault && failure.expectedFailure && failure.repair,
    'every CI failure-mode fixture must include a reproducible fault, expected failure, and repair');
}
const expectedIds = referenceSet.cases.map(item => item.id);
assert.equal(referenceSet.schemaVersion, 2, 'golden reference-set schema must be supported');
assert.equal(scientificEvidence.schemaVersion, 1, 'scientific evidence register schema must be supported');
assert.equal(referenceManifest.schemaVersion, 2, 'reference manifest schema must be supported');
assert.equal(referenceManifest.evidenceRegister, 'reference-sets/rice-disease-evidence.json',
  'manifest must identify the scientific evidence register');
assert.equal(scientificEvidence.cases.length, 6, 'scientific evidence must cover all six game cases');
assert.deepEqual(scientificEvidence.cases.map(item => item.id).sort(), [...expectedIds].sort(),
  'scientific evidence and golden set must cover the same case IDs');
const sourceIds = scientificEvidence.sources.map(source => source.id);
assert.ok(scientificEvidence.localContextSources.length >= 2, 'Bangladesh context sources must be documented');
for (const context of scientificEvidence.localContextSources) {
  assert.ok(sourceIds.includes(context.sourceRef) && context.scope,
    'Bangladesh context source must be linked with a clear scope limitation');
}
assert.equal(new Set(sourceIds).size, sourceIds.length, 'scientific source IDs must be unique');
for (const source of scientificEvidence.sources) {
  assert.ok(source.organization && source.title && source.url.startsWith('https://'),
    'every scientific source must include organization, title, and HTTPS URL');
  assert.ok(!/Sri Lanka Department of Agriculture/i.test(source.organization), 'Sri Lanka DOA must not be used in the Bangladesh-first evidence register');
}
for (const item of scientificEvidence.cases) {
  assert.ok(item.scientificName && item.category, item.id + ' must state its scientific identity/scope');
  assert.ok(item.primaryFieldCues.length >= 2, item.id + ' must provide multiple field cues');
  assert.ok(item.differential.length >= 1, item.id + ' must provide a differential/uncertainty note');
  assert.ok(item.visualAnnotations.length >= 2, item.id + ' must provide visual annotation guidance');
  assert.ok(item.bangla && item.bangla.cues.length >= 2 && item.bangla.differential.length >= 1 && item.bangla.visual.length >= 2 && item.bangla.progressionCaveat,
    item.id + ' must provide Bangla progression caveat');
  assert.ok(item.bangla && item.bangla.cues.length >= 2 && item.bangla.differential.length >= 1 && item.bangla.visual.length >= 2,
    item.id + ' must provide Bangla-first field, differential, and visual guidance');
  assert.ok(item.progressionCaveat, item.id + ' must state progression limitations');
  assert.ok(item.sourceRefs.length >= 2, item.id + ' must cite at least two supporting sources');
  assert.ok(item.sourceRefs.every(id => sourceIds.includes(id)), item.id + ' must use known source IDs');
  assert.ok(item.bangladeshEvidence?.sourceRefs?.length >= 1, item.id + ' must link Bangladesh-specific evidence');
  assert.ok(item.bangladeshEvidence.sourceRefs.every(id => sourceIds.includes(id) && /Bangladesh Rice Research Institute|Department of Agricultural Extension|BAMIS/.test(scientificEvidence.sources.find(source => source.id === id).organization)), item.id + ' must use authentic Bangladesh institutional evidence');
  assert.match(item.reviewStatus, /source-linked/,
    item.id + ' must remain honestly labelled as source-linked, not expert-certified');
  assert.match(item.reviewStatus, /source-linked/,
    item.id + ' must remain honestly labelled as source-linked, not expert-certified');
}
for (const marker of ['const scientificEvidence=', 'function evidenceDiagram(', 'function evidencePanel(', 'গিঁট/neck inset', 'কাণ্ডের cutaway', 'শূককীট', 'বিকল্প উপস্থাপনা · গিঁট/শীষের গলা', 'এটি হোয়াইটহেডের পূর্বধাপ নয়',
  'বৈজ্ঞানিক প্রমাণ ও চিত্র নির্দেশিকা', 'বাংলাদেশি উৎস-সংযুক্ত · শিক্ষামূলক (বিশেষজ্ঞ সনদ নয়)',
  'চিত্রটি মূল-আঁকা schematic', 'item.bangla.visual']) {
  assert.ok(source.includes(marker), 'scientific evidence UI is missing: ' + marker);
}

assert.equal(referenceManifest.id, 'diagnosis-game-rice-simulation-reference-set',
  'the rice simulation reference-set manifest must be present');
assert.deepEqual(referenceManifest.expectedCaseIds, referenceSet.cases.map(item => item.id),
  'reference-set manifest and golden cases must stay in sync');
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

// Parent/iframe completion integrity.
assert.ok(app.includes("e.origin !== window.location.origin"), 'reject non-same-origin messages');
assert.ok(app.includes("e.source !== frame.contentWindow"), 'bind message to expected iframe');
assert.ok(app.includes("d.version !== 1") && app.includes("d.passed !== true"), 'require versioned explicit pass');
assert.ok(app.includes("d.game === 'scout' && d.correct !== true"), 'scout requires correct diagnosis');
assert.ok(app.includes("Number(d.correctAnswers) < 1"), 'farmer requires correct diagnosis');
assert.ok(!app.includes('https://krishi-gov-bd.web.app') && !app.includes('https://diagnosis-game.pages.dev'), 'example origins not trusted');
assert.match(source, /postMessage\(\{type:"krishi-journey",version:1,game:"scout",score:score,passed:true,correct:true\},window\.location\.origin\)/, 'scout sends same-origin pass only');
assert.ok(!source.includes('},"*")'), 'scout no wildcard target');
assert.ok(smartFarmer.includes('const passed = this.correctAnswers >= 1;'), 'farmer requires correct diagnosis');
assert.ok(smartFarmer.includes('passed: true, correctAnswers: this.correctAnswers'), 'farmer includes pass evidence');
assert.ok(smartFarmer.includes('}, window.location.origin)'), 'farmer same-origin target');
assert.ok(!smartFarmer.includes('},"*")'), 'farmer no wildcard target');
assert.ok(journey.includes('recordStage(id: JourneyGameId, score: number, passed: boolean)'), 'journey requires explicit pass');
assert.ok(journey.includes('if (!passed) return current;'), 'failed stages not persisted');
assert.ok(app.includes('কোনো পেশাগত সনদ'), 'progress is not a credential');
assert.ok(app.includes('Disease Incidence Assessment'), 'measurement describes incidence');
assert.ok(!app.includes('PhaseDiagnose - Implementation needed'), 'diagnosis phase must be interactive');
assert.ok(app.includes('const expected = [...new Set(evidenceIds.map(id => FIELD_CASES[id]?.id).filter(Boolean))]'), 'diagnosis targets must derive from collected field evidence');
assert.ok(app.includes('const correct = expected.length > 0 && expected.length === selected.length && expected.every(id => selected.includes(id))'), 'multi-cause diagnosis must require an exact match with all collected evidence');
assert.ok(app.includes('নির্বাচন যাচাই করুন') && app.includes('একাধিক সম্ভাব্য কারণ নির্ণয়'), 'diagnosis phase must expose the multi-select assessment flow');
assert.ok(app.includes("if (correct) { playSound('success', soundEnabled); onUnlockAchievement('sharp_eye'); } else playSound('error', soundEnabled);"), 'Sharp Eye achievement must unlock only after an exact multi-cause match');
assert.ok(app.includes('রোগের severity, অর্থনৈতিক ক্ষতিসীমা (ETL) বা স্প্রে করার নির্দেশ নয়'), 'incidence distinct from severity and ETL');
assert.ok(!app.includes('etlStages') && !app.includes('etlPercent') && !app.includes('isAboveETL'), 'unsupported BLB ETL removed');
assert.ok(!app.includes('ETL-এর কাছে'), 'BLB scenario must not imply an unverified ETL threshold');
assert.ok(fieldWorld.includes("title: 'ফড়িং (Odonata)'"), 'dragonfly correctly named');
assert.ok(!/ঝিঁঝিঁ পোকা \/ ড্র্যাগনফ্লাই|৫০-১০০টি|৩০-১০০টি|২০০০\+ পোকা|BLB ব্যাকটেরিয়ার বিকল্প পোষক/.test(fieldWorld), 'unsupported field facts removed');

// Home mini-game integration: all four must be reachable from the main Home path.
const arcade = readFileSync(new URL('../src/arcade/Arcade.tsx', import.meta.url), 'utf8');
assert.ok(app.includes("import Arcade from './arcade/Arcade'"), 'Home must import the mini-game launcher');
assert.ok(app.includes('<Arcade soundEnabled={soundEnabled}'), 'Home must render the mini-game launcher');
for (const game of ['QuizGame', 'MatchGame', 'HuntGame', 'SortGame']) {
  assert.ok(arcade.includes(`lazy(() => import('../games/${game}'))`), game + ' must be loaded on demand');
  assert.ok(arcade.includes(`<${game} {...common} />`), game + ' must be playable from the launcher');
}
assert.ok(arcade.includes('<Suspense'), 'on-demand games must expose a loading state');
assert.ok(arcade.includes("setView(game.id)"), 'each Home game card must launch its selected game');
assert.ok(arcade.includes('setView(\'home\')'), 'each mini-game must have a return-to-Home path');
assert.ok(!app.includes('আরও গেম আসছে!'), 'remove obsolete future-game recommendations now that mini-games are available');

console.log('Passed: Home four-game integration, lazy loading, Bangla learning UI, six case mappings, four complete stages per case, sheath disease distinction, source/public parity, JS syntax, and simulation timer/end-state checks.');
