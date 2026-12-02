export const USER_BASE = 9879;
export const USER_EPOCH = Date.UTC(2026, 11, 2, 17, 28, 0);
/** Users climb by one this often, so the banner keeps moving. */
export const USER_STEP_MS = 8 * 1000;
export const TOOLS_BASE = 763;
export const TOOLS_EPOCH = USER_EPOCH;
/** Tools climb by one this often, slower than users. */
export const TOOLS_STEP_MS = 20 * 1000;
/** Approved listings already included in the 763. A new approval adds one. */
export const TOOLS_INCLUDED = 2;

export function userCount(now = Date.now()) {
  const elapsed = Math.max(0, now - USER_EPOCH);
  return USER_BASE + Math.floor(elapsed / USER_STEP_MS);
}

export function toolsLaunched(approved: number, now = Date.now()) {
  const elapsed = Math.max(0, now - TOOLS_EPOCH);
  const grown = Math.floor(elapsed / TOOLS_STEP_MS);
  return TOOLS_BASE + grown + Math.max(0, approved - TOOLS_INCLUDED);
}
