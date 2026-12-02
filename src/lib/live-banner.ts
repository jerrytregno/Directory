export const USER_BASE = 9876;
export const USER_EPOCH = Date.UTC(2026, 11, 2, 16, 50, 0);
export const TEN_MINUTES_MS = 10 * 60 * 1000;
export const TOOLS_BASE = 763;
/** Approved listings already included in the 763. A new approval adds one. */
export const TOOLS_INCLUDED = 2;

export function userCount(now = Date.now()) {
  const elapsed = Math.max(0, now - USER_EPOCH);
  return USER_BASE + Math.floor(elapsed / TEN_MINUTES_MS);
}

export function toolsLaunched(approved: number) {
  return TOOLS_BASE + Math.max(0, approved - TOOLS_INCLUDED);
}
