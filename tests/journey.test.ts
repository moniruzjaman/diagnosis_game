import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  JOURNEY_KEY,
  JOURNEY_STAGE_MAP,
  JOURNEY_STAGES,
  completedCount,
  loadJourney,
  recordStage,
} from '../src/journey';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
});

describe('journey stages', () => {
  it('has a unique id per stage and a matching map entry', () => {
    const ids = JOURNEY_STAGES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(JOURNEY_STAGE_MAP[id]).toBeDefined();
      expect(JOURNEY_STAGE_MAP[id].id).toBe(id);
    }
  });
});

describe('loadJourney', () => {
  it('returns a fresh state when nothing is stored', () => {
    const state = loadJourney();
    expect(state.stages).toBeTruthy();
    expect(completedCount(state)).toBe(0);
  });

  it('falls back to defaults on corrupt storage', () => {
    localStorage.setItem(JOURNEY_KEY, '{not json');
    expect(() => loadJourney()).not.toThrow();
    expect(completedCount(loadJourney())).toBe(0);
  });
});

describe('recordStage', () => {
  it('records a passing score and increments the completed count', () => {
    let state = loadJourney();
    expect(completedCount(state)).toBe(0);
    state = recordStage('scout', 85, true);
    expect(completedCount(state)).toBe(1);
  });

  it('ignores failing runs', () => {
    const state = recordStage('scout', 40, false);
    expect(completedCount(state)).toBe(0);
  });

  it('keeps the best score when replaying a stage', () => {
    recordStage('doctor', 60, true);
    const state = recordStage('doctor', 90, true);
    expect(state.stages.doctor.bestScore).toBe(90);
    const lower = recordStage('doctor', 70, true);
    expect(lower.stages.doctor.bestScore).toBe(90);
    expect(lower.stages.doctor.plays).toBe(3);
  });

  it('persists across reloads via localStorage', () => {
    recordStage('farmer', 75, true);
    const reloaded = loadJourney();
    expect(reloaded.stages.farmer.done).toBe(true);
    expect(completedCount(reloaded)).toBe(1);
  });
});
