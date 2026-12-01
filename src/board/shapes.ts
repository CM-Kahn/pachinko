import type { GateSpec, Pocket, TigerSpec, Vec } from './types';

/**
 * The shapes of the catchers, shared by the physics (as walls) and the drawing.
 * All points are relative to the centre of the catcher's mouth, y down.
 */

/** Field pins keep this far clear of a tulip's centre line (plus a margin) so a ball always has room. */
export const TULIP_KEEP_OUT_HALF_WIDTH = 26;
export const TULIP_CLOSED_HALF_WIDTH = 15;
export const TULIP_BASE = 11;
/** The arms hinge here, below the centre of the mouth. Set with the arm length so the tulip is as easy to hit as it always was. */
export const TULIP_FLOOR = 5;
/** Length of an arm from hinge to tip; it is rigid, so the same open or shut. */
export const TULIP_ARM = 14;
/** Open, the arms lie out this far above flat (radians), so a ball that lands on one rolls in. */
const TULIP_OPEN_TILT = (20 * Math.PI) / 180;
export const TULIP_OPEN_HALF_WIDTH = TULIP_BASE + TULIP_ARM * Math.cos(TULIP_OPEN_TILT);

/**
 * The two arms and the floor of a tulip, as one open chain from left tip to right tip.
 * Each arm is a rigid flap hinged at the end of the floor: shut it stands upright, open it
 * swings out to lie nearly flat.
 */
export function tulipOutline(open: boolean): Vec[] {
  const tip = open ? TULIP_OPEN_HALF_WIDTH : TULIP_CLOSED_HALF_WIDTH;
  const top = TULIP_FLOOR - Math.sqrt(TULIP_ARM * TULIP_ARM - (tip - TULIP_BASE) ** 2);
  return [
    { x: -tip, y: top },
    { x: -TULIP_BASE, y: TULIP_FLOOR },
    { x: TULIP_BASE, y: TULIP_FLOOR },
    { x: tip, y: top },
  ];
}

/** A plain cup: two short walls and a floor. */
export function cupOutline(halfWidth: number): Vec[] {
  return [
    { x: -halfWidth, y: -10 },
    { x: -halfWidth + 3, y: 16 },
    { x: halfWidth - 3, y: 16 },
    { x: halfWidth, y: -10 },
  ];
}

/** Walls of a pocket in its current state; the crown has none (the tiger's ears are its walls). */
export function pocketOutline(pocket: Pocket, open: boolean): Vec[] {
  if (pocket.kind === 'tulip') return tulipOutline(open);
  if (pocket.kind === 'crown') return [];
  return cupOutline(pocket.halfWidth);
}

/** True when a ball centred at (dx, dy) from the mouth has been caught. */
export function isCaught(pocket: Pocket, dx: number, dy: number): boolean {
  switch (pocket.kind) {
    case 'tulip':
      return Math.abs(dx) < 12 && dy > -8 && dy < 15;
    case 'crown':
      return Math.abs(dx) < 12 && dy > -16 && dy < 10;
    default:
      return Math.abs(dx) < pocket.halfWidth - 9 && dy > -4 && dy < 13;
  }
}

/** The solid parts of the tiger, as circles: the head, then the two ears. */
export function tigerCircles(t: TigerSpec): { x: number; y: number; r: number }[] {
  return [
    { x: t.x, y: t.y, r: t.radius },
    { x: t.x - t.earDx, y: t.y - t.earDy, r: t.earRadius },
    { x: t.x + t.earDx, y: t.y - t.earDy, r: t.earRadius },
  ];
}

/** How many blades a windmill has. */
export const WINDMILL_BLADES = 6;

/** Distance between the centres of a gate's two pins at a luck setting from -1 to +1. */
export function gateSpacing(gate: GateSpec, luck: number): number {
  const l = Math.min(1, Math.max(-1, luck));
  return l < 0 ? gate.normal + (gate.min - gate.normal) * -l : gate.normal + (gate.max - gate.normal) * l;
}

/** Where a gate's two pins sit at a luck setting. */
export function gatePins(gate: GateSpec, luck: number): [Vec, Vec] {
  const half = gateSpacing(gate, luck) / 2;
  return [
    { x: gate.x - half, y: gate.y },
    { x: gate.x + half, y: gate.y },
  ];
}
