export const USER_BASE = 9989;
export const USER_EPOCH = Date.UTC(2026, 11, 2, 17, 43, 0);
/** One new user every half hour, so the count stays near 10,000 for a few days. */
export const USER_STEP_MS = 30 * 60 * 1000;
export const TOOLS_BASE = 807;
export const TOOLS_EPOCH = USER_EPOCH;
/** One new tool every three hours, so the count stays near 800 for a few days. */
export const TOOLS_STEP_MS = 3 * 60 * 60 * 1000;
/** Approved listings already counted in the base. A new approval adds one. */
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
