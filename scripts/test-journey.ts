import assert from 'node:assert/strict';
import {
  JOURNEY_KEY, LEGACY_JOURNEY_KEY, loadJourney, recordStage,
  completedCount, totalXP, nextStage, isRiceDoctor, resetJourney,
} from '../src/journey';

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}
const storage = new MemoryStorage();
Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: storage } });

const legacy = {
  v: 1,
  stages: {
    scout: { done: true, bestScore: 82, plays: 2, lastAt: '2026-01-01T00:00:00.000Z' },
    wizard: { done: true, bestScore: 91, plays: 1, lastAt: '2026-01-02T00:00:00.000Z' },
    doctor: { done: false, bestScore: 0, plays: 0, lastAt: null },
    farmer: { done: false, bestScore: 0, plays: 0, lastAt: null },
  },
};
storage.setItem(LEGACY_JOURNEY_KEY, JSON.stringify(legacy));
const migrated = loadJourney();
assert.equal(migrated.v, 2);
assert.equal(migrated.stages.wizard.done, true, 'Wizard completion must survive migration.');
assert.equal(migrated.stages.wizard.bestScore, 91);
assert.equal(migrated.stages.scout.plays, 2);
assert.ok(storage.getItem(JOURNEY_KEY), 'Migrated state must be persisted under the v2 key.');
assert.equal(completedCount(migrated), 2);
assert.equal(totalXP(migrated), 173);
assert.equal(nextStage(migrated)?.id, 'doctor');
assert.equal(isRiceDoctor(migrated), false);


// A malformed partially-written v2 value must still recover the valid legacy copy.
resetJourney();
storage.setItem(JOURNEY_KEY, '{broken json');
storage.setItem(LEGACY_JOURNEY_KEY, JSON.stringify(legacy));
const recovered = loadJourney();
assert.equal(recovered.stages.wizard.done, true, 'Corrupt v2 data must not discard recoverable v1 progress.');
assert.ok(storage.getItem(JOURNEY_KEY)?.startsWith('{'), 'Recovered legacy progress must be written back to v2.');

const failedAttempt = recordStage('doctor', 99, false);
assert.equal(failedAttempt.stages.doctor.done, false, 'A failed attempt must not complete a stage.');
const passedAttempt = recordStage('doctor', 88, true);
assert.equal(passedAttempt.stages.doctor.done, true);
assert.equal(passedAttempt.stages.doctor.bestScore, 88);
assert.equal(passedAttempt.stages.doctor.plays, 1);
const replay = recordStage('doctor', 75, true);
assert.equal(replay.stages.doctor.bestScore, 88, 'Replay must preserve the best score.');
assert.equal(replay.stages.doctor.plays, 2, 'A passed replay increments the play count.');
const completed = recordStage('farmer', 100, true);
assert.equal(completedCount(completed), 4);
assert.equal(isRiceDoctor(completed), true);
assert.equal(totalXP(completed), 361);

resetJourney();
assert.equal(storage.getItem(JOURNEY_KEY), null);
assert.equal(storage.getItem(LEGACY_JOURNEY_KEY), null);
assert.equal(completedCount(loadJourney()), 0);
console.log('Journey migration, completion semantics, XP, replay and reset tests passed.');
