import { timingSafeEqual } from "node:crypto";

const KNOWN = ["Vision_@2404", "Vision@_2404"];

export const SIGNUPS_PASSWORD = "Vision@_2404";

export function acceptedAdminPasswords() {
  const values = [process.env.ADMIN_PASSWORD, process.env.ARTICLE_ADMIN_PASSWORD, ...KNOWN];
  return [...new Set(values.map((value) => value?.trim()).filter((value): value is string => Boolean(value)))];
}

export function passwordMatches(input: string, expected: string) {
  const left = Buffer.from(input);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
