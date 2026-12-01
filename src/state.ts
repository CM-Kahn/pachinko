export interface GameState {
  /** Balls the player has left to shoot. Carries over between visits. */
  ballsRemaining: number;
  /** Total balls won on this device. Carries over between visits. */
  ballsAwarded: number;
}

export const STARTING_BALLS = 250;
const KEY = 'pachinko.progress';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function deviceStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    // Private browsing can block storage; progress then lasts for the visit only.
    return null;
  }
}

function count(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
}

/**
 * Progress from saved text. Anything missing or odd falls back to a fresh start: a full
 * tray and nothing awarded. (Saves from before Balls Remaining was kept have only
 * Balls Awarded, and get a full tray.)
 */
export function parseProgress(text: string | null | undefined): GameState {
  let raw: unknown;
  try {
    raw = text ? JSON.parse(text) : null;
  } catch {
    raw = null;
  }
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return { ballsRemaining: count(o.ballsRemaining) ?? STARTING_BALLS, ballsAwarded: count(o.ballsAwarded) ?? 0 };
}

/** The counters as the player left them on this device, or a fresh start. */
export function newGameState(store: Store | null = deviceStore()): GameState {
  try {
    return parseProgress(store?.getItem(KEY));
  } catch {
    // Storage unavailable; start fresh.
    return parseProgress(null);
  }
}

/** Both counters back to a fresh start: a full tray and nothing awarded. */
export function freshGameState(): GameState {
  return parseProgress(null);
}

export function saveProgress(state: GameState, store: Store | null = deviceStore()): void {
  try {
    store?.setItem(KEY, JSON.stringify({ ballsRemaining: count(state.ballsRemaining) ?? 0, ballsAwarded: count(state.ballsAwarded) ?? 0 }));
  } catch {
    // Not saved; nothing useful to do about it.
  }
}
