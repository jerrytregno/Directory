const HOUR_MS = 60 * 60 * 1000;

function hourlyBoost(id: string, hourIndex: number) {
  let hash = 0;
  const key = `${id}:${hourIndex}`;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return 10 + (hash % 6);
}

export function displayViews(
  realViews: number,
  submittedAt: number,
  id: string,
  now = Date.now(),
) {
  if (!submittedAt) return realViews;
  const elapsed = Math.max(0, now - submittedAt);
  if (elapsed < HOUR_MS) return realViews;

  const hoursAfterBoost = Math.floor(elapsed / HOUR_MS) - 1;
  let bonus = 500;
  for (let hour = 1; hour <= hoursAfterBoost; hour += 1) {
    bonus += hourlyBoost(id, hour);
  }
  return realViews + bonus;
}
