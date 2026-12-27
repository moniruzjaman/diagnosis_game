import { describe, expect, it } from 'vitest';
import { HUB_GAMES } from '../src/game-catalog';

describe('game catalog', () => {
  it('has unique game ids', () => {
    const ids = HUB_GAMES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every game has the required display fields', () => {
    for (const game of HUB_GAMES) {
      expect(game.title.trim()).not.toBe('');
      expect(game.titleEn.trim()).not.toBe('');
      expect(game.summary.trim()).not.toBe('');
      expect(game.summaryEn.trim()).not.toBe('');
      expect(game.duration.trim()).not.toBe('');
      expect(game.skills.length).toBeGreaterThan(0);
    }
  });

  it('uses only known categories and launch modes', () => {
    for (const game of HUB_GAMES) {
      expect(['core', '3d', 'quick']).toContain(game.category);
      expect(['route', 'arcade']).toContain(game.launchMode);
      expect(game.route.startsWith('/')).toBe(true);
    }
  });
});
