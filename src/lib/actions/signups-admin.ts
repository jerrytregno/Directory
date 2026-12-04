"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { SIGNUPS_PASSWORD, passwordMatches } from "@/lib/admin-passwords";

const COOKIE = "signups_admin";

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 16) throw new Error("AUTH_SECRET is missing.");
  return new TextEncoder().encode(value);
}

function expectedPassword() {
  return process.env.SIGNUPS_PASSWORD?.trim() || SIGNUPS_PASSWORD;
}

export async function signupsAdminUnlocked() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.scope === "signups-admin";
  } catch {
    return false;
  }
}

export async function unlockSignupsAdmin(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const password = String(formData.get("password") || "").trim();
  const expected = expectedPassword();
  if (!expected || !passwordMatches(password, expected)) return { error: "That password is incorrect." };

  const token = await new SignJWT({ scope: "signups-admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin/signups",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin/signups");
}
