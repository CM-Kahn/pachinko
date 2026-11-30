import { describe, expect, it } from 'vitest';
import { STARTING_BALLS, freshGameState, newGameState, parseProgress, saveProgress } from './state';

function memoryStore(): { getItem(k: string): string | null; setItem(k: string, v: string): void } {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe('game state', () => {
  it('starts a first visit with a full tray and nothing awarded', () => {
    expect(newGameState(memoryStore())).toEqual({ ballsRemaining: STARTING_BALLS, ballsAwarded: 0 });
    expect(newGameState(null)).toEqual({ ballsRemaining: STARTING_BALLS, ballsAwarded: 0 });
  });

  it('carries both counters over to the next visit', () => {
    const store = memoryStore();
    saveProgress({ ballsRemaining: 12, ballsAwarded: 1234 }, store);
    expect(newGameState(store)).toEqual({ ballsRemaining: 12, ballsAwarded: 1234 });
  });

  it('keeps an empty tray empty (the refill card offers more)', () => {
    const store = memoryStore();
    saveProgress({ ballsRemaining: 0, ballsAwarded: 50 }, store);
    expect(newGameState(store)).toEqual({ ballsRemaining: 0, ballsAwarded: 50 });
  });

  it('gives a full tray to saves from before Balls Remaining was kept', () => {
    expect(parseProgress('{"ballsAwarded":300}')).toEqual({ ballsRemaining: STARTING_BALLS, ballsAwarded: 300 });
  });

  it('ignores damaged saved data', () => {
    expect(parseProgress('nope')).toEqual(freshGameState());
    expect(parseProgress('{"ballsAwarded":-5,"ballsRemaining":"lots"}')).toEqual(freshGameState());
    expect(parseProgress('{"ballsAwarded":7.9,"ballsRemaining":3.2}')).toEqual({ ballsRemaining: 3, ballsAwarded: 7 });
    expect(parseProgress(null)).toEqual(freshGameState());
  });
});
