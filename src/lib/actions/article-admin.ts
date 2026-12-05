"use server";

import { cookies } from "next/headers";
import { acceptedAdminPasswords, passwordMatches } from "@/lib/admin-passwords";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { SignJWT, jwtVerify } from "jose";
import { defaultArticleAuthor } from "@/lib/article-author";
import { deleteStoredArticle, saveStoredArticle, slugifyTitle } from "@/lib/article-store";
import { saveArticleImage } from "@/lib/article-images";

const COOKIE = "article_admin";

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 16) throw new Error("AUTH_SECRET is missing.");
  return new TextEncoder().encode(value);
}

export async function articleAdminUnlocked() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.scope === "article-admin";
  } catch {
    return false;
  }
}

export async function unlockArticleAdmin(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const password = String(formData.get("password") || "").trim();
  if (!acceptedAdminPasswords().some((expected) => passwordMatches(password, expected))) return { error: "That password is incorrect." };
  const token = await new SignJWT({ scope: "article-admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  const next = String(formData.get("next") || "");
  redirect(next.startsWith("/admin/article") ? next : "/admin/article/new");
}

function requireUnlocked() {
  return articleAdminUnlocked().then((ok) => {
    if (!ok) redirect("/admin/article");
  });
}

function existingAuthorImage(formData: FormData) {
  const current = String(formData.get("existingAuthorImage") || "").trim();
  if (current.startsWith("/") || current.startsWith("https://")) return current;
  return defaultArticleAuthor.image;
}

export async function publishArticle(formData: FormData) {
  await requireUnlocked();
  const id = String(formData.get("id") || "") || undefined;
  const back = id ? `/admin/article/${id}` : "/admin/article/new";
  const uploaded = formData.get("authorImage");
  try {
    let authorImage = existingAuthorImage(formData);
    if (uploaded instanceof File && uploaded.size > 0) {
      const saved = await saveArticleImage(uploaded);
      if (saved.error || !saved.url) throw new Error(saved.error || "Add an author photo.");
      authorImage = saved.url;
    }
    const saved = await saveStoredArticle({
      id,
      slug: slugifyTitle(String(formData.get("slug") || "")),
      metaTitle: String(formData.get("metaTitle") || ""),
      titleTag: String(formData.get("titleTag") || ""),
      description: String(formData.get("description") || ""),
      contentHtml: String(formData.get("contentHtml") || ""),
      authorName: String(formData.get("authorName") || ""),
      authorImage,
    });
    revalidatePath("/");
    revalidatePath("/articles");
    revalidatePath(`/articles/${saved.slug}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not publish the article.";
    redirect(`${back}?error=${encodeURIComponent(message)}`);
  }
  redirect("/admin/article");
}

export async function removeArticle(formData: FormData) {
  await requireUnlocked();
  const id = String(formData.get("id") || "");
  const slug = String(formData.get("slug") || "");
  if (id) await deleteStoredArticle(id);
  revalidatePath("/");
  revalidatePath("/articles");
  if (slug) revalidatePath(`/articles/${slug}`);
  redirect("/admin/article");
}
